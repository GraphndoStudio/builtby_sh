export interface LetterheadRecord {
  id: string;
  date: string;
  recipientName: string;
  recipientAddress: string;
  salutation: string;
  body: string;
  signOff: string;
  senderName: string;
  senderRole: string;
  updatedAt: string;
}

export interface ProposalSection {
  id: string;
  title: string;
  content: string;
}

export interface ProposalRecord {
  id: string;
  quotationNo: string;
  monthLabel: string;
  projectName: string;
  projectSubtitle: string;
  preparedBy: string;
  preparedFor: string;
  sections: ProposalSection[];
  standardValue: number;
  concession: number;
  paymentTerms: string;
  showApprovalPage: boolean;
  updatedAt: string;
}

export interface StudioDocumentsDatabase {
  letterheads: LetterheadRecord[];
  proposals: ProposalRecord[];
}
