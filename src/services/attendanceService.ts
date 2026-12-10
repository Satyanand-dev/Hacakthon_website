import type { AttendanceRecord, ParticipantView } from '../types/admin';
import { getMockDb, pushActivity, subscribeMockDb, updateMockDb } from './mockStore';
import { buildParticipantViews } from './participantsService';

export type ScanOutcome =
  | { status: 'ready'; participant: ParticipantView }
  | { status: 'duplicate'; participant: ParticipantView; markedAt: string }
  | { status: 'invalid'; code: string; message: string };

export interface CheckedInEntry {
  record: AttendanceRecord;
  participant: ParticipantView;
}

export const attendanceService = {
  lookupByQrOrCode(rawCode: string): ScanOutcome {
    const code = rawCode.trim();
    if (!code) {
      return { status: 'invalid', code, message: 'Empty QR payload.' };
    }

    const participants = buildParticipantViews();
    const match = participants.find(
      (p) =>
        p.qr_code.toLowerCase() === code.toLowerCase() ||
        p.id.toLowerCase() === code.toLowerCase() ||
        p.roll_no.toLowerCase() === code.toLowerCase(),
    );

    if (!match) {
      return {
        status: 'invalid',
        code,
        message: `No registered participant matches code "${code}".`,
      };
    }

    if (match.attendance_status === 'present' && match.checked_in_at) {
      return {
        status: 'duplicate',
        participant: match,
        markedAt: match.checked_in_at,
      };
    }

    return { status: 'ready', participant: match };
  },

  async markPresent(
    participantId: string,
    method: 'qr' | 'manual',
    markedBy = 'admin@pixelhacks.dev',
  ): Promise<{ alreadyPresent: boolean; participant: ParticipantView }> {
    const current = buildParticipantViews().find((p) => p.id === participantId);
    if (!current) {
      throw new Error('Participant not found.');
    }

    if (current.attendance_status === 'present') {
      return { alreadyPresent: true, participant: current };
    }

    updateMockDb((draft) => {
      draft.attendance.unshift({
        id: `att-${Date.now()}`,
        participant_id: participantId,
        marked_at: new Date().toISOString(),
        method,
        marked_by: markedBy,
      });
      pushActivity(draft, {
        type: 'attendance',
        title: 'Participant checked in',
        description: `${current.name} marked present via ${method.toUpperCase()}`,
      });
    });

    const updated = buildParticipantViews().find((p) => p.id === participantId)!;
    return { alreadyPresent: false, participant: updated };
  },

  getLiveCheckIns(): CheckedInEntry[] {
    const db = getMockDb();
    const participants = buildParticipantViews();
    const map = new Map(participants.map((p) => [p.id, p]));

    return [...db.attendance]
      .sort((a, b) => new Date(b.marked_at).getTime() - new Date(a.marked_at).getTime())
      .map((record) => {
        const participant = map.get(record.participant_id);
        return participant ? { record, participant } : null;
      })
      .filter((item): item is CheckedInEntry => Boolean(item));
  },

  getSummary(): { present: number; total: number; attendanceOptional: boolean } {
    const db = getMockDb();
    const presentIds = new Set(db.attendance.map((a) => a.participant_id));
    return {
      present: presentIds.size,
      total: db.participants.length,
      attendanceOptional: db.settings.attendance_optional,
    };
  },

  subscribe(listener: () => void): () => void {
    return subscribeMockDb(listener);
  },
};
