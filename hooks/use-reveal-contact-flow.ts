"use client";

// 연락처 공개 플로우 공통 훅 — 피드·마이페이지·찜 목록에서 동일하게 사용.
// reveal API 호출 + 공개된 글 ID·연락처 상태 관리 + (옵션) toast 피드백을 한곳에 모은다.

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useContactReveal, type RevealedContact } from "./use-contact-reveal";
import { useRevealedIds } from "./use-revealed-ids";
import type { UserProfile } from "@/lib/types";

export function useRevealContactFlow(options?: { notify?: boolean }): {
  /** 연락처 공개 시도. 성공 여부 반환 (ProfileDetailView onRevealContact에 그대로 전달 가능) */
  revealContact: (profile: UserProfile) => Promise<boolean>;
  isRevealed: (profileId: number | string) => boolean;
  getRevealedContact: (profileId: number | string) => RevealedContact | undefined;
} {
  const notify = options?.notify ?? true;
  const { reveal } = useContactReveal();
  const { revealedIds, addRevealedId } = useRevealedIds();
  const [revealedContacts, setRevealedContacts] = useState<Record<string, RevealedContact>>({});

  const revealContact = useCallback(
    async (profile: UserProfile): Promise<boolean> => {
      const postId = String(profile.id);
      const { success, error, contact } = await reveal(postId);
      if (success) {
        addRevealedId(postId);
        if (contact) setRevealedContacts((prev) => ({ ...prev, [postId]: contact }));
        if (notify) toast.success("연락처가 공개되었어요.");
        return true;
      }
      if (notify) toast.error(error ?? "연락처 공개에 실패했어요");
      return false;
    },
    [reveal, addRevealedId, notify]
  );

  const isRevealed = useCallback(
    (profileId: number | string) => revealedIds.has(String(profileId)),
    [revealedIds]
  );

  const getRevealedContact = useCallback(
    (profileId: number | string) => revealedContacts[String(profileId)],
    [revealedContacts]
  );

  return { revealContact, isRevealed, getRevealedContact };
}
