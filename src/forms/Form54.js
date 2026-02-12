export const DISCIPLINARY_WITNESS_HEARING = {
    formId: "form54",
    sections: [
      {
        rows: [
          {
            type: "witness-header",
            title: "የምስክር መስሚያ ሰነድ",
            committeeHeader: "የዲሲፕሊን ኮሚቴ አባላት",
            members: [
              { key: "member_1", num: "❶" },
              { key: "member_2", num: "❷" },
              { key: "member_3", num: "❸" }
            ]
          },
          {
            type: "witness-info",
            witnessHeader: "1ኛ ምስክር :-",
            fields: [
              { am: "ስም", key: "witnessName" },
              { am: "ዕድሜ", key: "witnessAge" },
              { am: "የስራ መደብ", key: "witnessJob" }
            ]
          },
          {
            type: "testimony-block",
            lineCount: 10 
          },
          {
            type: "witness-footer",
            label: "ፊርማ",
            key: "witnessSig" // Added key for state management
          },
          {
            type: "committee-sig-footer",
            label: "የዲሲፕሊን ኮሚቴዎች ፊርማ",
            lineCount: 3 
          }
        ]
      }
    ]
  };