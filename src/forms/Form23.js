export const COMPLAINT_LOG = {
  formId: "FORM_23",
  formName: "Complaint Log",
  formType: "complaint",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'department',
      'complaintLog'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one complaint must be logged
        validate: (formData) => {
          const complaints = formData.complaintLog;
          if (!complaints || !Array.isArray(complaints)) return false;
          
          return complaints.some(complaint => 
            complaint && typeof complaint === 'object' && 
            (complaint.organization || complaint.complainantName || complaint.complaintDetails)
          );
        },
        message: "❌ At least one complaint must be logged"
      },
      {
        // Rule 2: Validate each complaint entry that has data
        validate: (formData) => {
          const complaints = formData.complaintLog;
          if (!complaints || !Array.isArray(complaints)) return true;
          
          return complaints.every((complaint, index) => {
            if (!complaint || typeof complaint !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(complaint).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['organization', 'complainantName', 'serviceProduct', 'complaintDetails', 'complaintDate'];
            
            return requiredFields.every(field => {
              const fieldValue = complaint[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const complaints = formData.complaintLog;
          if (!complaints || !Array.isArray(complaints)) return "❌ Complaint log data is invalid";
          
          const incompleteEntries = [];
          
          complaints.forEach((complaint, index) => {
            if (!complaint || typeof complaint !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(complaint).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'organization', label: 'የቅሬታ አቅራቢው ተቋም (Organization)' },
              { key: 'complainantName', label: 'ቅሬታውን ያቀረበው ሰው ስም (Complainant Name)' },
              { key: 'serviceProduct', label: 'የቀረበው አገልግሎት/ምርት (Service/Product)' },
              { key: 'complaintDetails', label: 'የቀረበው ቅሬታ (Complaint Details)' },
              { key: 'complaintDate', label: 'የቀረበበት ቀን (Complaint Date)' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = complaint[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`የቅሬታ ${index + 1} (Complaint ${index + 1}): የጎዱ መስኮች (Missing fields): ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Complaint entry validation failed";
          
          return `❌ ያልተሟሉ የቅሬታ መዝገቦች (Incomplete complaint entries):\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate complaint date is not in the future
        validate: (formData) => {
          const complaints = formData.complaintLog;
          if (!complaints || !Array.isArray(complaints)) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          return complaints.every(complaint => {
            if (!complaint || typeof complaint !== 'object') return true;
            
            const complaintDate = complaint.complaintDate;
            if (!complaintDate || typeof complaintDate !== 'string') return true;
            
            const date = new Date(complaintDate);
            return !isNaN(date.getTime()) && date <= today;
          });
        },
        message: (formData) => {
          const complaints = formData.complaintLog;
          if (!complaints || !Array.isArray(complaints)) return "❌ Complaint date validation error";
          
          const futureDates = [];
          
          complaints.forEach((complaint, index) => {
            if (!complaint || typeof complaint !== 'object') return;
            
            const complaintDate = complaint.complaintDate;
            if (!complaintDate || typeof complaintDate !== 'string') return;
            
            const date = new Date(complaintDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              futureDates.push(`የቅሬታ ${index + 1} (Complaint ${index + 1}): የማይሰራ ቀን (Invalid date): "${complaintDate}"`);
            } else if (date > today) {
              futureDates.push(`የቅሬታ ${index + 1} (Complaint ${index + 1}): የቅሬታ ቀን ወደፊት ሊሆን አይችልም (Complaint date cannot be in the future): "${complaintDate}"`);
            }
          });
          
          if (futureDates.length === 0) return "❌ Complaint date validation failed";
          
          return `❌ የቅሬታ ቀን ስህተቶች (Complaint date errors):\n${futureDates.map(date => `• ${date}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate contact information format
        validate: (formData) => {
          const complaints = formData.complaintLog;
          if (!complaints || !Array.isArray(complaints)) return true;
          
          return complaints.every(complaint => {
            if (!complaint || typeof complaint !== 'object') return true;
            
            // Validate phone number if provided
            if (complaint.phone && complaint.phone.trim() !== '') {
              const phone = complaint.phone.trim();
              const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
              return phoneRegex.test(phone);
            }
            
            // Validate email if provided
            if (complaint.email && complaint.email.trim() !== '') {
              const email = complaint.email.trim();
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              return emailRegex.test(email);
            }
            
            return true;
          });
        },
        message: (formData) => {
          const complaints = formData.complaintLog;
          if (!complaints || !Array.isArray(complaints)) return "❌ Contact information validation error";
          
          const contactErrors = [];
          
          complaints.forEach((complaint, index) => {
            if (!complaint || typeof complaint !== 'object') return;
            
            // Check phone number
            if (complaint.phone && complaint.phone.trim() !== '') {
              const phone = complaint.phone.trim();
              const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
              
              if (!phoneRegex.test(phone)) {
                contactErrors.push(`የቅሬታ ${index + 1} (Complaint ${index + 1}): የማይሰራ ስልክ ቁጥር (Invalid phone number): "${phone}"`);
              }
            }
            
            // Check email
            if (complaint.email && complaint.email.trim() !== '') {
              const email = complaint.email.trim();
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              
              if (!emailRegex.test(email)) {
                contactErrors.push(`የቅሬታ ${index + 1} (Complaint ${index + 1}): የማይሰራ ኢሜይል (Invalid email): "${email}"`);
              }
            }
          });
          
          if (contactErrors.length === 0) return "❌ Contact information validation failed";
          
          return `❌ የአድራሻ ስህተቶች (Contact information errors):\n${contactErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate department is selected
        validate: (formData) => {
          const department = formData.department;
          return department && typeof department === 'string' && department.trim() !== '';
        },
        message: "❌ የስራ ክፍል መምረጥ አለብዎት (Department must be selected)"
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      department: [
        {
          validate: (value) => {
            return value && typeof value === 'string' && value.trim() !== '';
          },
          message: "❌ የስራ ክፍል መምረጥ አለብዎት (Department must be selected)"
        }
      ],
      complaintLog: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ ከፍተኛው 100 ቅሬታዎች ብቻ (Maximum 100 complaints allowed): ${value.length}`;
            }
            return "❌ Too many complaint entries";
          }
        },
        {
          // Validate organization name format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(complaint => {
              if (!complaint || !complaint.organization || typeof complaint.organization !== 'string') return true;
              
              const org = complaint.organization.trim();
              if (org === '') return true;
              
              return org.length >= 2 && org.length <= 200 &&
                     /^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(org);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Organization name validation error";
            
            const invalidOrgs = [];
            
            value.forEach((complaint, index) => {
              if (!complaint || !complaint.organization || typeof complaint.organization !== 'string') return;
              
              const org = complaint.organization.trim();
              if (org === '') return;
              
              if (org.length < 2) {
                invalidOrgs.push(`የቅሬታ ${index + 1}: የተቋም ስም ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
              } else if (org.length > 200) {
                invalidOrgs.push(`የቅሬታ ${index + 1}: የተቋም ስም ከ200 ፊደላት መብለጥ የለበትም (አሁን: ${org.length})`);
              } else if (!/^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(org)) {
                invalidOrgs.push(`የቅሬታ ${index + 1}: የማይፈቀዱ ፊደላት በተቋም ስም: "${org.substring(0, 30)}..."`);
              }
            });
            
            if (invalidOrgs.length === 0) return "❌ Organization name validation failed";
            
            return `❌ የማይሰሩ የተቋም ስሞች (Invalid organization names):\n${invalidOrgs.map(org => `• ${org}`).join('\n')}`;
          }
        },
        {
          // Validate complainant name format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(complaint => {
              if (!complaint || !complaint.complainantName || typeof complaint.complainantName !== 'string') return true;
              
              const name = complaint.complainantName.trim();
              if (name === '') return true;
              
              return name.length >= 2 && name.length <= 100 &&
                     /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(name);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Complainant name validation error";
            
            const invalidNames = [];
            
            value.forEach((complaint, index) => {
              if (!complaint || !complaint.complainantName || typeof complaint.complainantName !== 'string') return;
              
              const name = complaint.complainantName.trim();
              if (name === '') return;
              
              if (name.length < 2) {
                invalidNames.push(`የቅሬታ ${index + 1}: የቅሬታ አቅራቢ ስም ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
              } else if (name.length > 100) {
                invalidNames.push(`የቅሬታ ${index + 1}: የቅሬታ አቅራቢ ስም ከ100 ፊደላት መብለጥ የለበትም (አሁን: ${name.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(name)) {
                invalidNames.push(`የቅሬታ ${index + 1}: የማይፈቀዱ ፊደላት በቅሬታ አቅራቢ ስም: "${name.substring(0, 30)}..."`);
              }
            });
            
            if (invalidNames.length === 0) return "❌ Complainant name validation failed";
            
            return `❌ የማይሰሩ የቅሬታ አቅራቢ ስሞች (Invalid complainant names):\n${invalidNames.map(name => `• ${name}`).join('\n')}`;
          }
        },
        {
          // Validate complaint details length
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(complaint => {
              if (!complaint || !complaint.complaintDetails || typeof complaint.complaintDetails !== 'string') return true;
              
              const details = complaint.complaintDetails.trim();
              if (details === '') return true;
              
              return details.length >= 10 && details.length <= 500;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Complaint details validation error";
            
            const detailErrors = [];
            
            value.forEach((complaint, index) => {
              if (!complaint || !complaint.complaintDetails || typeof complaint.complaintDetails !== 'string') return;
              
              const details = complaint.complaintDetails.trim();
              if (details === '') return;
              
              if (details.length < 10) {
                detailErrors.push(`የቅሬታ ${index + 1}: የቅሬታ ዝርዝር ቢያንስ 10 ፊደላት ሊኖረው ይገባል (አሁን: ${details.length})`);
              } else if (details.length > 500) {
                detailErrors.push(`የቅሬታ ${index + 1}: የቅሬታ ዝርዝር ከ500 ፊደላት መብለጥ የለበትም (አሁን: ${details.length})`);
              }
            });
            
            if (detailErrors.length === 0) return "❌ Complaint details validation failed";
            
            return `❌ የቅሬታ ዝርዝር ስህተቶች (Complaint details errors):\n${detailErrors.map(detail => `• ${detail}`).join('\n')}`;
          }
        },
        {
          // Validate city name format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(complaint => {
              if (!complaint || !complaint.city || typeof complaint.city !== 'string') return true;
              
              const city = complaint.city.trim();
              if (city === '') return true;
              
              return city.length >= 2 && city.length <= 50 &&
                     /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(city);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ City validation error";
            
            const cityErrors = [];
            
            value.forEach((complaint, index) => {
              if (!complaint || !complaint.city || typeof complaint.city !== 'string') return;
              
              const city = complaint.city.trim();
              if (city === '') return;
              
              if (city.length < 2) {
                cityErrors.push(`የቅሬታ ${index + 1}: የከተማ ስም ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
              } else if (city.length > 50) {
                cityErrors.push(`የቅሬታ ${index + 1}: የከተማ ስም ከ50 ፊደላት መብለጥ የለበትም (አሁን: ${city.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(city)) {
                cityErrors.push(`የቅሬታ ${index + 1}: የማይፈቀዱ ፊደላት በከተማ ስም: "${city.substring(0, 20)}..."`);
              }
            });
            
            if (cityErrors.length === 0) return "❌ City validation failed";
            
            return `❌ የማይሰሩ የከተማ ስሞች (Invalid city names):\n${cityErrors.map(city => `• ${city}`).join('\n')}`;
          }
        },
        {
          // Validate description length
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(complaint => {
              if (!complaint || !complaint.description || typeof complaint.description !== 'string') return true;
              
              const desc = complaint.description.trim();
              if (desc === '') return true;
              
              return desc.length <= 300;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Description length validation error";
            
            const descErrors = [];
            
            value.forEach((complaint, index) => {
              if (complaint && complaint.description && complaint.description.trim().length > 300) {
                descErrors.push(`የቅሬታ ${index + 1}: ${complaint.description.trim().length} ፊደላት (ከፍተኛው: 300)`);
              }
            });
            
            if (descErrors.length === 0) return "❌ Description validation failed";
            
            return `❌ ረጅም መግለጫዎች (Long descriptions):\n${descErrors.map(desc => `• ${desc}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "",
      rows: [
        {
          type: "instruction-inline",
          label: "የስራ ክፍል",
          name: "department",
        },
        {
          type: "complaint-log-table",
          name: "complaintLog",
          headers: [
            "ተ.ቁ", 
            "የቅሬታ አቅራቢው ተቋም", 
            "ቅሬታውን ያቀረበው ሰው ስም", 
            "አድራሻ", // Parent for City, Phone, Email
            "ቅሬታ የቀረበበት አገልግሎት/ምርት", 
            "የቀረበው ቅሬታ", 
            "ቅሬታ የቀረበበት ቀን", 
            "መግለጫ"
          ],
          subHeaders: ["ከተማ", "ስልክ ቁጥር", "ኢሜይል"],
          addButtonLabel: "+"
        }
      ]
    }
  ]
};