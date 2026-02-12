export const RECORDS_DISPOSAL_REQ = {
  formId: "form50",
  sections: [
    {
      rows: [
        {
          // Top right section for Date and Reference
          type: "f50-header-meta",
          name: "headerInfo"
        },
        {
          // To (Approval) and From (Disposal Requester) fields
          type: "f50-address-block",
          name: "addressInfo"
        },
        {
          // Numbered items: 1. Document Title, 2. Doc No, 3. Issue No
          type: "f50-document-details",
          name: "documentDetails"
        },
        {
          // 4. Reasons for Disposal: multiple lines for description
          type: "f50-disposal-reason",
          name: "disposalInfo",
          lines: 4 // Matches the visual lines in the screenshot
        },
        {
          // Footer section for Name and Signature
          type: "f50-signature-footer",
          name: "signatureData"
        }
      ]
    }
  ]
};