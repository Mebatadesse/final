export const DISCIPLINARY_SUMMONS_OFFICER = {
  formId: "form51",
  sections: [
    {
      rows: [
        /* Row 1: Recipient */
        { type: "f51-header-recipient" },
        
        /* Row 3: THE MISSING SUBJECT (Corrected Phrasing) */
        { 
          type: "f51-subject-line", 
          text: "ጉዳዩ፡- ያቀረቡትን የዲሲፕሊን ክስ ማመልከቻ በአካል ቀርበው እንዲያስረዱ ስለመጠየቅ" 
        },
        /* Row 4: Body Paragraph */
        { type: "f51-body-paragraph" },
        /* Row 5: Appointment Details */
        { type: "f51-appointment-row" },
        /* Row 6: Footer Signature */
        { type: "f51-footer-block" }
      ]
    }
  ]
};