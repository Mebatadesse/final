export const TELEPHONE_SLIP_1 = {
    formId: "form53",
    sections: [
      {
        rows: [
          /* SECTION 1 */
          { type: "f53-section-title", title: "1. Message Details:" },
          { type: "f53-input", label: "Date", id: "f53_date" },
          { type: "f53-input", label: "Time", id: "f53_time" },
          
          /* SECTION 2 */
          { type: "f53-section-title", title: "2. Caller Information:" },
          { type: "f53-input", label: "Name", id: "f53_name" },
          { type: "f53-input", label: "Gender", id: "f53_gender" },
          { type: "f53-input", label: "Company/Organization", id: "f53_org" },
          { 
            type: "f53-double-input", 
            label1: "Contact Information: Phone No", id1: "f53_phone", 
            label2: "Email", id2: "f53_email" 
          },
          { type: "f53-input", label: "Message Foe", id: "f53_foe" },
          { type: "f53-input", label: "Message", id: "f53_msg" },
          { type: "f53-input", label: "Action Required", id: "f53_action" },
          { type: "f53-input", label: "Follow Up Deadline", id: "f53_deadline" },
  
          /* SECTION 3 */
          { type: "f53-section-title", title: "3. Message Taken By:" },
          { type: "f53-input", label: "Name", id: "f53_taken_name" },
          { type: "f53-input", label: "Department", id: "f53_taken_dept" },
          { type: "f53-input", label: "Position", id: "f53_taken_pos" },
          { type: "f53-input", label: "Date", id: "f53_taken_date" },
  
          /* SECTION 4 */
          { type: "f53-section-title", title: "4. Contact Method:" },
          { type: "f53-input", label: "Preferred Contact Method", id: "f53_pref_contact" }
        ]
      }
    ]
  };