import type { Annotation } from "@/types/annotation";

interface GroupGeneral {
  id: number;
  name: string;
  description: string;
  referenceNumber: string;
  type: string;
  owner: string;
  ownerInfo: string;
  dateFrom: string | Date | null;
  dateTo: string | Date | null;
  sipType: number;
}

interface GroupMember {
  id: number;
  type: "group" | "target" | string;
  name: string;
}

interface Group {
  general: GroupGeneral;
  members: GroupMember[];
  memberOf: GroupMember[];
  annotations: Annotation[];
}

interface GroupSearchFilter {
  groupId: number | null;
  name: string;
  agency: string | null;
  userId: string | null;
  memberOf: string;
  type: string | null;
  nonDisplayOnly: boolean;
  states: number[];
}

interface GroupSearchResultItem {
  id: number;
  name: string;
  type: string;
  agency: string;
  owner: string;
  state: number;
}

interface GroupSearchResponse {
  filter: GroupSearchFilter;
  groups: GroupSearchResultItem[];
  amount: number;
  offset: number;
  limit: number;
}

export type {
  Group,
  GroupGeneral,
  GroupMember,
  GroupSearchFilter,
  GroupSearchResponse,
  GroupSearchResultItem,
};
