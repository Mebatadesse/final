export const COMPLAINT_WITNESS_HEARING = {
    formId: "form64",
    sections: [
      {
        rows: [
          {
            type: "f64-main-title",
            label: "የምስክር መስሚያ ሰነድ"
          },
          {
            type: "f64-committee-members",
            title: "የቅሬታ ሰሚ ኮሚቴ አባላት",
            count: 5
          },
          {
            type: "f64-witness-info",
            title: "1ኛ ምስክር :-",
            fields: [
              { label: "ስም:", key: "witness_name" },
              { label: "ዕድሜ:", key: "witness_age" },
              { label: "የስራ መደብ:", key: "witness_job" }
            ]
          },
          {
            type: "f64-testimony-area",
            lineCount: 6 
          },
          {
            type: "f64-witness-sig-row",
            label: "ፊርማ:"
          },
          {
            type: "f64-committee-signatures",
            label: "የቅሬታ ሰሚ ኮሚቴዎች ፊርማ:",
            count: 3
          }
        ]
      }
    ]
  };