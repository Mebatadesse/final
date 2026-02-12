export const COMPLAINT_APPLICANT_SUMMONS = {
    formId: "form62",
    sections: [
      {
        rows: [
          {
            type: "f62-header-simple",
            toLabel: "ለ",
            fromLabel: "ከመደአ"
          },
          {
            type: "f62-subject-line",
            label: "ጉዳዩ፡- የቀረቡትን የቅሬታ ማመልከቻ በአካል ቀርበው እንዲያስረዱ ስለመጠየቅ"
          },
          {
            type: "f62-paragraph-block",
            textStart: "በቀን",
            textEnd: "ዓ.ም ጽፈው ባቀረቡት የቅሬታ ማመልከቻ ላይ ስለጉዳዩ ተጨማሪ ነጥቦችን ማግኘት ይቻል ዘንድ ከታች በተጠቀሰው ቀን እና ቦታ በአካል ቀርበው ስለጉዳዩ እንዲያስረዱ እንጠይቃለን::"
          },
          {
            type: "f62-appointment-row",
            prefix: "የቀጠሮ ቀን፣ሰዓት እና ቦታ፡- በ",
            daySuffix: "ቀን",
            timeSuffix: "ሰዓት",
            placeSuffix: "ቦታ"
          },
          {
            type: "f62-footer-signature",
            closing: "ከሰላምታ ጋር",
            salutation: "አቶ/ወ/ሮ/ወ/ሪት",
            title: "የቅሬታ ኮሚቴ ሰብሳቢ"
          }
        ]
      }
    ]
  };