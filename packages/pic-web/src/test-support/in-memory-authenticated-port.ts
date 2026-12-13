import type { PlayerSession, RepositoryPort } from "pic-engine";
import {
  GroupNotFoundError, prepareGroupSave, prepareMembershipRevision, prepareSymptomReorder, type SymptomGroup,
} from "pic-engine";

/** A deterministic authenticated owner store for composition tests; it never performs network I/O. */
export function createInMemoryAuthenticatedPort(): RepositoryPort {
  const groups = new Map<string, SymptomGroup>();
  const sessions = new Map<string, PlayerSession>();
  const libraryRows = new Map<string, { id: string; treatment_id: string; use_count: number }>();
  const libraryRowIdByTreatmentId = new Map<string, string>();
  const usedKeysByRowId = new Map<string, Set<string>>();
  let nextId = 0;
  const nextIdPrefix = (prefix: string) => `${prefix}-${++nextId}`;

  return {
    async getGroup(groupId) {
      return structuredClone(groups.get(groupId) ?? null);
    },
    async saveGroup(group) {
      groups.set(group.id, prepareGroupSave(groups.get(group.id) ?? null, group));
    },
    async commitMembershipRevision(input) {
      const group = groups.get(input.groupId);
      if (!group) throw new GroupNotFoundError(input.groupId);
      const committed = prepareMembershipRevision(group, input);
      groups.set(input.groupId, committed);
      return structuredClone(committed);
    },
    async reorderSymptoms(id, ids, revision) {
      const group = groups.get(id);
      if (!group) throw new GroupNotFoundError(id);
      const committed = prepareSymptomReorder(group, ids, revision);
      groups.set(id, committed);
      return structuredClone(committed);
    },
    async getPlayerSession(sessionId) {
      return sessions.get(sessionId) ?? null;
    },
    async savePlayerSession(session) {
      sessions.set(session.id, session);
    },
    async getOrCreateLibraryRow(treatmentId, provenance) {
      const existingId = libraryRowIdByTreatmentId.get(treatmentId);
      const existing = existingId === undefined ? undefined : libraryRows.get(existingId);
      if (existing !== undefined) {
        return {
          ...existing, provenance, variant_type: "original" as const, global_reference_id: treatmentId,
          protocol_content: null, created_at: new Date().toISOString(),
        };
      }
      const row = {
        id: nextIdPrefix("library"), treatment_id: treatmentId, use_count: 0, provenance,
        variant_type: "original" as const, global_reference_id: treatmentId, protocol_content: null,
        created_at: new Date().toISOString(),
      };
      libraryRows.set(row.id, row);
      libraryRowIdByTreatmentId.set(treatmentId, row.id);
      return row;
    },
    async incrementUseCount(libraryRowId, idempotencyKey) {
      const row = libraryRows.get(libraryRowId);
      if (row === undefined) throw new Error(`no library row "${libraryRowId}"`);
      let used = usedKeysByRowId.get(libraryRowId);
      if (used === undefined) {
        used = new Set();
        usedKeysByRowId.set(libraryRowId, used);
      }
      if (!used.has(idempotencyKey)) {
        used.add(idempotencyKey);
        row.use_count += 1;
      }
      return {
        ...row, provenance: { source: "guest_promotion", first_seen_at: new Date().toISOString() },
        variant_type: "original" as const, global_reference_id: row.treatment_id, protocol_content: null,
        created_at: new Date().toISOString(),
      };
    },
    async appendTimelineEvent(event) {
      return { ...event, id: nextIdPrefix("timeline"), created_at: new Date().toISOString() };
    },
    async promoteGuestToAccount(input) {
      if (input.group !== null) await this.saveGroup(input.group);
      await this.savePlayerSession(input.playerSession);
      const libraryEntry = await this.getOrCreateLibraryRow(input.playerSession.treatment_id, {
        source: "guest_promotion", first_seen_at: new Date().toISOString(),
      });
      const libraryRow = await this.incrementUseCount(libraryEntry.id, input.playerSession.id);
      const event = await this.appendTimelineEvent({
        log_type: "treatment_execution", treatment_id: input.playerSession.treatment_id,
        library_row_id: libraryRow.id, linked_group_id: input.playerSession.linked_group_id, metadata: null,
      });
      const timelineEvent = { ...event, id: input.playerSession.id };
      return { group: input.group, playerSession: input.playerSession, libraryRow, timelineEvent };
    },
    async getGuestSessionGate() {
      return { gateTriggered: false, pendingFinishRequest: null };
    },
    async saveGuestSessionGate() {},
    async listTreatments() {
      return [];
    },
    async getTreatment() {
      return null;
    },
  };
}
