export const COMPLAINT_APP = {
  formId: "FORM_24",
  formName: "Complaint Submission Form",
  formType: "complaint-submission",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'orgDept', 'submitterName', 'serviceProduct', 'complaintText', 'complaintDate'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate complaint date is not in the future
        validate: (formData) => {
          const complaintDate = formData.complaintDate;
          if (!complaintDate) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const date = new Date(complaintDate);
          return !isNaN(date.getTime()) && date <= today;
        },
        message: (formData) => {
          const complaintDate = formData.complaintDate;
          
          if (!complaintDate) return "❌ Date of Complaint is required";
          
          const date = new Date(complaintDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${complaintDate}". Use YYYY-MM-DD format`;
          }
          
          if (date > today) {
            return "❌ Complaint date cannot be in the future";
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 2: Validate contact information format if provided
        validate: (formData) => {
          const phone = formData.phone;
          const email = formData.email;
          
          // Phone validation if provided
          if (phone && phone.trim() !== '') {
            const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
            if (!phoneRegex.test(phone.trim())) {
              return false;
            }
          }
          
          // Email validation if provided
          if (email && email.trim() !== '') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
              return false;
            }
          }
          
          return true;
        },
        message: (formData) => {
          const phone = formData.phone;
          const email = formData.email;
          
          const errors = [];
          
          if (phone && phone.trim() !== '') {
            const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
            if (!phoneRegex.test(phone.trim())) {
              errors.push(`Invalid phone number: "${phone}" (valid: +2519xxxxxxxx or 09xxxxxxxx)`);
            }
          }
          
          if (email && email.trim() !== '') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
              errors.push(`Invalid email format: "${email}"`);
            }
          }
          
          if (errors.length === 0) return "❌ Contact information validation failed";
          
          return `❌ Contact information errors:\n${errors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate complaint text is descriptive enough
        validate: (formData) => {
          const complaintText = formData.complaintText;
          if (!complaintText) return false;
          
          const trimmed = complaintText.trim();
          return trimmed.length >= 20 && trimmed.length <= 1000;
        },
        message: (formData) => {
          const complaintText = formData.complaintText;
          
          if (!complaintText) {
            return "❌ Complaint description is required";
          }
          
          const trimmed = complaintText.trim();
          if (trimmed.length < 20) {
            return `❌ Complaint must be at least 20 characters (current: ${trimmed.length})`;
          }
          
          if (trimmed.length > 1000) {
            return `❌ Complaint cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Complaint validation failed";
        }
      },
      {
        // Rule 4: Validate names are proper
        validate: (formData) => {
          const orgDept = formData.orgDept;
          const submitterName = formData.submitterName;
          
          const validateName = (name) => {
            if (!name) return false;
            const trimmed = name.trim();
            return trimmed.length >= 2 && 
                   trimmed.length <= 100 &&
                   /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(trimmed);
          };
          
          return validateName(orgDept) && validateName(submitterName);
        },
        message: (formData) => {
          const orgDept = formData.orgDept;
          const submitterName = formData.submitterName;
          
          const errors = [];
          
          if (!orgDept || orgDept.trim().length < 2) {
            errors.push("Organization/Department must be at least 2 characters");
          } else if (orgDept.trim().length > 100) {
            errors.push("Organization/Department cannot exceed 100 characters");
          } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(orgDept.trim())) {
            errors.push("Organization/Department contains invalid characters");
          }
          
          if (!submitterName || submitterName.trim().length < 2) {
            errors.push("Submitter name must be at least 2 characters");
          } else if (submitterName.trim().length > 100) {
            errors.push("Submitter name cannot exceed 100 characters");
          } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,-]+$/i.test(submitterName.trim())) {
            errors.push("Submitter name contains invalid characters");
          }
          
          if (errors.length === 0) return "❌ Name validation failed";
          
          return `❌ Name errors:\n${errors.map(error => `• ${error}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      orgDept: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && 
                   trimmed.length <= 100 &&
                   /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(trimmed);
          },
          message: (value) => {
            if (!value) return "❌ Organization/Department is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Organization/Department must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Organization/Department cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(trimmed)) {
              return "❌ Organization/Department contains invalid characters";
            }
            
            return "❌ Organization/Department validation failed";
          }
        }
      ],
      submitterName: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && 
                   trimmed.length <= 100 &&
                   /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,-]+$/i.test(trimmed);
          },
          message: (value) => {
            if (!value) return "❌ Submitter name is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Submitter name must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Submitter name cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,-]+$/i.test(trimmed)) {
              return "❌ Submitter name contains invalid characters";
            }
            
            return "❌ Submitter name validation failed";
          }
        }
      ],
      city: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && 
                   trimmed.length <= 50 &&
                   /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(trimmed);
          },
          message: (value) => {
            if (!value || value.trim() === '') return null;
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ City name must be at least 2 characters";
            }
            
            if (trimmed.length > 50) {
              return `❌ City name cannot exceed 50 characters (current: ${trimmed.length})`;
            }
            
            if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(trimmed)) {
              return "❌ City name contains invalid characters";
            }
            
            return null;
          }
        }
      ],
      phone: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            
            const trimmed = value.trim();
            const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
            return phoneRegex.test(trimmed);
          },
          message: (value) => {
            if (!value || value.trim() === '') return null;
            
            return `❌ Invalid phone number: "${value}" (valid: +2519xxxxxxxx or 09xxxxxxxx)`;
          }
        }
      ],
      email: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            
            const trimmed = value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(trimmed);
          },
          message: (value) => {
            if (!value || value.trim() === '') return null;
            
            return `❌ Invalid email format: "${value}"`;
          }
        }
      ],
      serviceProduct: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 200;
          },
          message: (value) => {
            if (!value) return "❌ Service/Product is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Service/Product must be at least 2 characters";
            }
            
            if (trimmed.length > 200) {
              return `❌ Service/Product cannot exceed 200 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Service/Product validation failed";
          }
        }
      ],
      complaintText: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 20 && trimmed.length <= 1000;
          },
          message: (value) => {
            if (!value) return "❌ Complaint description is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 20) {
              return `❌ Complaint must be at least 20 characters (current: ${trimmed.length})`;
            }
            
            if (trimmed.length > 1000) {
              return `❌ Complaint cannot exceed 1000 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Complaint validation failed";
          }
        }
      ],
      complaintDate: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return !isNaN(date.getTime()) && date <= today;
          },
          message: (value) => {
            if (!value) return "❌ Date of Complaint is required";
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
            }
            
            if (date > today) {
              return "❌ Complaint date cannot be in the future";
            }
            
            return "❌ Date validation failed";
          }
        }
      ],
      signature: [
        {
          validate: (value) => {
            // Signature is optional
            if (!value || value.trim() === '') return true;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value || value.trim() === '') return null;
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Signature must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Signature cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return null;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "የቅሬታ ማቅረቢያ ቅጽ / Complaint Submission Form",
      rows: [
        {
          type: "complaint-form-row",
          number: "1.",
          labelAm: "ተቋም/የስራ ክፍል:",
          labelEn: "Organization/Department",
          name: "orgDept"
        },
        {
          type: "complaint-form-row",
          number: "2.",
          labelAm: "ቅሬታውን ያቀረበው ሰው ስም:",
          labelEn: "The name of the person who submitted the complaint",
          name: "submitterName"
        },
        {
          type: "complaint-address-row",
          number: "3.",
          fields: [
            { labelAm: "አድራሻ ከተማ:", labelEn: "Address: City", name: "city" },
            { labelAm: "ስልክ ቁጥር:", labelEn: "Phone Number", name: "phone" },
            { labelAm: "ኢሜል:", labelEn: "E-mail", name: "email" }
          ]
        },
        {
          type: "complaint-form-row",
          number: "4.",
          labelAm: "ቅሬታ የቀረበበት አገልግሎት/ምርት:",
          labelEn: "Complained of Service/Product",
          name: "serviceProduct"
        },
        {
          type: "complaint-form-row",
          number: "5.",
          labelAm: "ቅሬታ:",
          labelEn: "The complaint",
          name: "complaintText",
          isTextarea: true
        },
        {
          type: "complaint-form-row",
          number: "6.",
          labelAm: "ቅሬታ የቀረበበት ቀን:",
          labelEn: "Date of Complaint",
          name: "complaintDate",
          inputType: "date"
        },
        {
          type: "complaint-form-row",
          number: "7.",
          labelAm: "ፊርማ:",
          labelEn: "Signature",
          name: "signature"
        }
      ]
    }
  ]
};