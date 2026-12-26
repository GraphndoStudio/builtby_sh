import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { list, put } from "@vercel/blob";
import type { StudioDocumentsDatabase } from "@/types/documents";

const BLOB_PATH = "portfolio/content/graphndo-documents.json";
const LOCAL_PATH = path.join(process.cwd(), "data", "graphndo-documents.json");

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export const defaultDocumentsDatabase: StudioDocumentsDatabase = {
  letterheads: [
    {
      id: "ltr-sample-001",
      date: "27 Sep, 2026",
      recipientName: "Client Name",
      recipientAddress: "Client Address",
      salutation: "Dear Client,",
      body: "Thank you for partnering with GRAPHNDO Design & Creative Studio. We are pleased to confirm the scope and upcoming milestones for your project.\n\nOur team is committed to delivering thoughtful visual identity, clean architecture, and timely execution tailored to your goals.\n\nPlease feel free to reach out if you have any questions or require any adjustments.",
      signOff: "Regards,",
      senderName: "Sharukh",
      senderRole: "CREATIVE DIRECTOR",
      updatedAt: "2026-09-27T00:00:00.000Z",
    },
  ],
  proposals: [
    {
      id: "prop-gnd-qtn-001",
      quotationNo: "GND-QTN-001",
      monthLabel: "SEP 2026",
      projectName: "MediCore",
      projectSubtitle: "Hospital Management System",
      preparedBy: "Sharukh",
      preparedFor: "Ayyan Clinic",
      sections: [
        {
          id: "sec-1",
          title: "Introduction",
          content:
            "Healthcare operations involve multiple departments, people, and workflows working together every day.\n\nMediCore Hospital Management System is proposed as a centralized web-based platform to bring these workflows together into one structured system with dedicated access for administrators, doctors, and staff departments.",
        },
        {
          id: "sec-2",
          title: "Understanding the Requirements",
          content:
            "Primary User Groups:\n• Administrator — Central management, users, departments, and overall control.\n• Doctor — Doctor-specific workflows and access to relevant patient information.\n• Staff — Reception, Laboratory, Pharmacy, Billing, and Inventory modules connected through a single backend.",
        },
        {
          id: "sec-3",
          title: "Proposed Solution",
          content:
            "GRAPHNDO proposes a centralized, role-based, structured, and scalable web platform tailored to MediCore's daily operations.\n\nSystem Flow: ADMIN → DOCTOR → STAFF DEPARTMENTS (Reception → Laboratory → Pharmacy → Billing → Inventory).",
        },
        {
          id: "sec-4",
          title: "System Modules",
          content:
            "• Admin Portal — User, role, staff, department, and system controls.\n• Doctor Portal — Dedicated dashboard, consultation workflow, and patient records.\n• Reception Module — Patient registration, appointments, and front-desk operations.",
        },
        {
          id: "sec-5",
          title: "Staff Modules",
          content:
            "Dedicated workflows for Laboratory, Pharmacy, Billing, and Inventory operating under a master staff structure designed for future departmental expansion.",
        },
        {
          id: "sec-6",
          title: "Technology & Development",
          content:
            "Frontend: HTML5, CSS3, Bootstrap 4.5, JavaScript.\nBackend: Laravel (authentication, routing, business logic).\nDatabase: MySQL.\nEnvironment: XAMPP local development and deployment setup.",
        },
        {
          id: "sec-7",
          title: "Development Process",
          content:
            "1. Requirement Understanding\n2. System Structure\n3. Interface Development\n4. Backend Development\n5. Database Integration\n6. Testing\n7. Deployment",
        },
        {
          id: "sec-8",
          title: "Design Direction",
          content:
            "A warm, refined healthcare interface built for clarity and trust.\n• Primary: Deep Red (#9B1C1F)\n• Secondary: Warm Ivory (#F1E8DD)\n• Neutral: Dark Neutral (#111111)\n• Typography: Poppins",
        },
        {
          id: "sec-9",
          title: "Testing, Delivery & Future Development",
          content:
            "Functional testing across authentication, roles, forms, database operations, navigation, and responsiveness.\n\nFuture enhancements may include advanced reporting, dashboard analytics, SMS/WhatsApp integrations, online payments, and a patient portal.",
        },
        {
          id: "sec-10",
          title: "Scope & Terms",
          content:
            "• Project investment covers the modules defined in this proposal.\n• Significant scope changes will be evaluated and quoted separately.\n• Third-party services (hosting, domain, SMS, payment gateways) are not included unless specified.\n• Ongoing maintenance and support are available separately.",
        },
      ],
      standardValue: 20000,
      concession: 8500,
      paymentTerms:
        "Payment terms can be finalized between GRAPHNDO and the client before project commencement / final delivery.",
      showApprovalPage: true,
      updatedAt: "2026-09-27T00:00:00.000Z",
    },
  ],
};

export async function getDocumentsDatabase(): Promise<StudioDocumentsDatabase> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({ prefix: BLOB_PATH, limit: 20 });
      if (blobs.length) {
        const latest = blobs.sort(
          (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime(),
        )[0];
        const res = await fetch(`${latest.url}?v=${latest.uploadedAt.getTime()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          return (await res.json()) as StudioDocumentsDatabase;
        }
      }
    } catch {
      // fall through
    }
  }

  try {
    const raw = await readFile(LOCAL_PATH, "utf-8");
    return JSON.parse(raw) as StudioDocumentsDatabase;
  } catch {
    return defaultDocumentsDatabase;
  }
}

export async function saveDocumentsDatabase(
  db: StudioDocumentsDatabase,
): Promise<StudioDocumentsDatabase> {
  if (hasBlobToken()) {
    await put(BLOB_PATH, JSON.stringify(db, null, 2), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  }
  if (!hasBlobToken() || process.env.VERCEL !== "1") {
    await mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await writeFile(LOCAL_PATH, JSON.stringify(db, null, 2), "utf-8");
  }
  return db;
}
