import type { Annotation } from "@/types/annotation";
import type { TargetProfile } from "@/types/target";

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
  profile?: GroupProfile;
  schedules?: GroupSchedule[];
  annotations: Annotation[];
  description?: GroupDescription;
  access?: GroupAccess;
}

interface GroupDescription {
  identifier: string;
  description: string;
  subject: string;
  creator: string;
  publisher: string;
  type: string;
  format: string;
  language: string;
  source: string;
  relation: string;
  contributor: string;
  coverage: string;
  issn: string;
  isbn: string;
}

interface GroupAccess {
  displayTarget: boolean;
  accessZone: number;
  accessZoneText: string;
  displayChangeReason: string;
  displayNote: string;
}

type GroupProfile = TargetProfile;

interface GroupSchedule {
  id?: number;
  cron: string;
  startDate: number | Date | string;
  endDate: number | Date | string | null;
  type: number;
  nextExecutionDate: number | Date | string | null;
  lastProcessedDate?: number | Date | string | null;
  owner: string;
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
  GroupAccess,
  GroupDescription,
  GroupGeneral,
  GroupMember,
  GroupProfile,
  GroupSchedule,
  GroupSearchFilter,
  GroupSearchResponse,
  GroupSearchResultItem,
};
