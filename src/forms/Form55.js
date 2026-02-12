export const INTER_OFFICE_MEMO = {
    formId: "form55",
    sections: [
      {
        rows: [
          {
            type: "memo-grid",
            fields: [
              { am: "ለ/ To:", key: "memoTo" },
              { am: "ከ/ From:", key: "memoFrom" },
              { am: "ጉዳዩ/ Subject:", key: "memoSubject", isTextArea: true },
              { am: "ግልባጭ/ Copy:", key: "memoCopy", isTextArea: true, wide: true }
            ]
          },
        ]
      }
    ]
  };