// Type definitions for jspdf-autotable
import "jspdf";

declare module "jspdf" {
    interface jsPDF {
        lastAutoTable: {
            finalY: number;
        };
    }
}
