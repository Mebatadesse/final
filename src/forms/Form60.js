export const COMPLAINT_SUBMISSION = {
    formId: "form60",
    sections: [
      {
        rows: [
          {
            type: "f60-header-fields",
            fields: [
              { am: "የአመልካች ስም", key: "applicantName" },
              { am: "የስራ መደብ", key: "jobPosition" },
              { am: "የአመልካች የስራ ክፍል", key: "applicantDepartment" },
              { am: "ቅሬታ የቀረበበት ኃላፊ ስም", key: "complainedManager" }
            ]
          },
          {
            type: "f60-section-title",
            label: "የቅሬታ መንስኤ:" // Now treated as a title
          },
          {
            type: "f60-lined-area",
            lineCount: 6,
            prefix: "complaint_details"
          },
          {
            type: "f60-section-title",
            label: "አመልካች የሚሻው መፍትሄ:"
          },
          {
            type: "f60-lined-area",
            lineCount: 6,
            prefix: "requested_solution"
          },
          {
            type: "f60-footer-sig",
            fields: [
              { am: "ቀን", key: "date" },
              { am: "ፊርማ", key: "signature" },
              { am: "ስልክ", key: "phone" }
            ],
            note: "*ማስታወሻ : ደጋፊ ማስረጃዎች ካሉ ከዚህ ቅፅ ጋር ተያይዘው መቅረብ አለባቸው፡፡"
          }
        ]
      }
    ]
  };