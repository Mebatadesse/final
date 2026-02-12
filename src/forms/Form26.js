export const MEETING_ATTENDANCE = {
  formId: "FORM_26",
  formName: "Meeting Attendance Register",
  formType: "meeting-attendance",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'meetingParticipants',
      'meetingPlace',
      'meetingDate',
      'meetingTime',
      'participantsList'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one participant must be registered
        validate: (formData) => {
          const participantsList = formData.participantsList;
          if (!participantsList || !Array.isArray(participantsList)) return false;
          
          return participantsList.some(participant => 
            participant && typeof participant === 'object' && 
            (participant.name || participant.department || participant.position)
          );
        },
        message: "❌ ቢያንስ አንድ ተሳታፊ መመዝገብ አለበት / At least one participant must be registered"
      },
      {
        // Rule 2: Validate each participant entry that has data
        validate: (formData) => {
          const participantsList = formData.participantsList;
          if (!participantsList || !Array.isArray(participantsList)) return true;
          
          return participantsList.every((participant, index) => {
            if (!participant || typeof participant !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(participant).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['name', 'gender', 'department', 'position'];
            
            return requiredFields.every(field => {
              const fieldValue = participant[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const participantsList = formData.participantsList;
          if (!participantsList || !Array.isArray(participantsList)) return "❌ Participants list data is invalid";
          
          const incompleteEntries = [];
          
          participantsList.forEach((participant, index) => {
            if (!participant || typeof participant !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(participant).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'name', label: 'ስም / Name' },
              { key: 'gender', label: 'ጾታ / Gender' },
              { key: 'department', label: 'የስራ ክፍል / Department' },
              { key: 'position', label: 'ሃላፊነት / Position' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = participant[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`ተሳታፊ ${index + 1} / Participant ${index + 1}: የጎዱ መስኮች / Missing fields: ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Participant entry validation failed";
          
          return `❌ ያልተሟሉ የተሳታፊ መዝገቦች / Incomplete participant entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate meeting date is not in the future
        validate: (formData) => {
          const meetingDate = formData.meetingDate;
          if (!meetingDate) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const date = new Date(meetingDate);
          return !isNaN(date.getTime()) && date <= today;
        },
        message: (formData) => {
          const meetingDate = formData.meetingDate;
          
          if (!meetingDate) return "❌ Meeting date is required";
          
          const date = new Date(meetingDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (isNaN(date.getTime())) {
            return `❌ Invalid meeting date format: "${meetingDate}"`;
          }
          
          if (date > today) {
            return "❌ Meeting date cannot be in the future";
          }
          
          return "❌ Meeting date validation failed";
        }
      },
      {
        // Rule 4: Validate meeting time format
        validate: (formData) => {
          const meetingTime = formData.meetingTime;
          if (!meetingTime) return true;
          
          // Accept HH:MM format (24-hour or 12-hour with AM/PM)
          const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$|^([0-1]?[0-9]):[0-5][0-9]\s?(AM|PM|am|pm)$/;
          return timeRegex.test(meetingTime.trim());
        },
        message: (formData) => {
          const meetingTime = formData.meetingTime;
          
          if (!meetingTime) return "❌ Meeting time is required";
          
          return `❌ Invalid time format: "${meetingTime}". Use HH:MM or HH:MM AM/PM format`;
        }
      },
      {
        // Rule 5: Validate gender field values
        validate: (formData) => {
          const participantsList = formData.participantsList;
          if (!participantsList || !Array.isArray(participantsList)) return true;
          
          const validGenders = ['ወንድ', 'ሴት', 'አይተረጎምም', 'Male', 'Female', 'Prefer not to say'];
          
          return participantsList.every(participant => {
            if (!participant || !participant.gender || typeof participant.gender !== 'string') return true;
            
            const gender = participant.gender.trim();
            if (gender === '') return true;
            
            return validGenders.some(valid => 
              gender.toLowerCase() === valid.toLowerCase()
            );
          });
        },
        message: (formData) => {
          const participantsList = formData.participantsList;
          if (!participantsList || !Array.isArray(participantsList)) return "❌ Gender validation error";
          
          const validGenders = ['ወንድ', 'ሴት', 'አይተረጎምም', 'Male', 'Female', 'Prefer not to say'];
          const invalidGenders = [];
          
          participantsList.forEach((participant, index) => {
            if (!participant || !participant.gender || typeof participant.gender !== 'string') return;
            
            const gender = participant.gender.trim();
            if (gender === '') return;
            
            const isValid = validGenders.some(valid => 
              gender.toLowerCase() === valid.toLowerCase()
            );
            
            if (!isValid) {
              invalidGenders.push(`ተሳታፊ ${index + 1}: የማይሰራ ጾታ / Invalid gender: "${gender}" (valid: ${validGenders.join(', ')})`);
            }
          });
          
          if (invalidGenders.length === 0) return "❌ Gender validation failed";
          
          return `❌ የማይሰሩ የጾታ ማመልከቻዎች / Invalid gender entries:\n${invalidGenders.map(gender => `• ${gender}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      meetingParticipants: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 200;
          },
          message: (value) => {
            if (!value) return "❌ Meeting participants description is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Participants description must be at least 2 characters";
            }
            
            if (trimmed.length > 200) {
              return `❌ Participants description cannot exceed 200 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Participants description validation failed";
          }
        }
      ],
      meetingPlace: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Meeting place is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Meeting place must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Meeting place cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Meeting place validation failed";
          }
        }
      ],
      meetingDate: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return !isNaN(date.getTime()) && date <= today;
          },
          message: (value) => {
            if (!value) return "❌ Meeting date is required";
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
            }
            
            if (date > today) {
              return "❌ Meeting date cannot be in the future";
            }
            
            return "❌ Meeting date validation failed";
          }
        }
      ],
      meetingTime: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$|^([0-1]?[0-9]):[0-5][0-9]\s?(AM|PM|am|pm)$/;
            return timeRegex.test(trimmed);
          },
          message: (value) => {
            if (!value) return "❌ Meeting time is required";
            
            return `❌ Invalid time format: "${value}". Use HH:MM or HH:MM AM/PM format`;
          }
        }
      ],
      participantsList: [
        {
          // Validate maximum participants
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ ከፍተኛው 100 ተሳታፊዎች / Maximum 100 participants allowed: ${value.length}`;
            }
            return "❌ Too many participant entries";
          }
        },
        {
          // Validate participant name format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(participant => {
              if (!participant || !participant.name || typeof participant.name !== 'string') return true;
              
              const name = participant.name.trim();
              if (name === '') return true;
              
              return name.length >= 2 && name.length <= 100 &&
                     /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(name);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Participant name validation error";
            
            const invalidNames = [];
            
            value.forEach((participant, index) => {
              if (!participant || !participant.name || typeof participant.name !== 'string') return;
              
              const name = participant.name.trim();
              if (name === '') return;
              
              if (name.length < 2) {
                invalidNames.push(`ተሳታፊ ${index + 1}: ስም ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
              } else if (name.length > 100) {
                invalidNames.push(`ተሳታፊ ${index + 1}: ስም ከ100 ፊደላት መብለጥ የለበትም (አሁን: ${name.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F.-]+$/i.test(name)) {
                invalidNames.push(`ተሳታፊ ${index + 1}: የማይፈቀዱ ፊደላት በስም`);
              }
            });
            
            if (invalidNames.length === 0) return "❌ Participant name validation failed";
            
            return `❌ የማይሰሩ ስሞች / Invalid names:\n${invalidNames.map(name => `• ${name}`).join('\n')}`;
          }
        },
        {
          // Validate phone number format if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(participant => {
              if (!participant || !participant.phone || typeof participant.phone !== 'string') return true;
              
              const phone = participant.phone.trim();
              if (phone === '') return true;
              
              const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
              return phoneRegex.test(phone);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Phone validation error";
            
            const phoneErrors = [];
            
            value.forEach((participant, index) => {
              if (!participant || !participant.phone || typeof participant.phone !== 'string') return;
              
              const phone = participant.phone.trim();
              if (phone === '') return;
              
              const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
              if (!phoneRegex.test(phone)) {
                phoneErrors.push(`ተሳታፊ ${index + 1}: የማይሰራ ስልክ ቁጥር / Invalid phone number: "${phone}"`);
              }
            });
            
            if (phoneErrors.length === 0) return "❌ Phone validation failed";
            
            return `❌ የስልክ ቁጥር ስህተቶች / Phone number errors:\n${phoneErrors.map(error => `• ${error}`).join('\n')}`;
          }
        },
        {
          // Validate email format if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(participant => {
              if (!participant || !participant.email || typeof participant.email !== 'string') return true;
              
              const email = participant.email.trim();
              if (email === '') return true;
              
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              return emailRegex.test(email);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Email validation error";
            
            const emailErrors = [];
            
            value.forEach((participant, index) => {
              if (!participant || !participant.email || typeof participant.email !== 'string') return;
              
              const email = participant.email.trim();
              if (email === '') return;
              
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              if (!emailRegex.test(email)) {
                emailErrors.push(`ተሳታፊ ${index + 1}: የማይሰራ ኢሜል / Invalid email: "${email}"`);
              }
            });
            
            if (emailErrors.length === 0) return "❌ Email validation failed";
            
            return `❌ ኢሜል ስህተቶች / Email errors:\n${emailErrors.map(error => `• ${error}`).join('\n')}`;
          }
        },
        {
          // Validate department name format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(participant => {
              if (!participant || !participant.department || typeof participant.department !== 'string') return true;
              
              const dept = participant.department.trim();
              if (dept === '') return true;
              
              return dept.length >= 2 && dept.length <= 100 &&
                     /^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(dept);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Department validation error";
            
            const deptErrors = [];
            
            value.forEach((participant, index) => {
              if (!participant || !participant.department || typeof participant.department !== 'string') return;
              
              const dept = participant.department.trim();
              if (dept === '') return;
              
              if (dept.length < 2) {
                deptErrors.push(`ተሳታፊ ${index + 1}: የስራ ክፍል ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
              } else if (dept.length > 100) {
                deptErrors.push(`ተሳታፊ ${index + 1}: የስራ ክፍል ከ100 ፊደላት መብለጥ የለበትም (አሁን: ${dept.length})`);
              } else if (!/^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(dept)) {
                deptErrors.push(`ተሳታፊ ${index + 1}: የማይፈቀዱ ፊደላት በየስራ ክፍል`);
              }
            });
            
            if (deptErrors.length === 0) return "❌ Department validation failed";
            
            return `❌ የማይሰሩ የስራ ክፍሎች / Invalid departments:\n${deptErrors.map(dept => `• ${dept}`).join('\n')}`;
          }
        },
        {
          // Validate position/role format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(participant => {
              if (!participant || !participant.position || typeof participant.position !== 'string') return true;
              
              const position = participant.position.trim();
              if (position === '') return true;
              
              return position.length >= 2 && position.length <= 100 &&
                     /^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(position);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Position validation error";
            
            const positionErrors = [];
            
            value.forEach((participant, index) => {
              if (!participant || !participant.position || typeof participant.position !== 'string') return;
              
              const position = participant.position.trim();
              if (position === '') return;
              
              if (position.length < 2) {
                positionErrors.push(`ተሳታፊ ${index + 1}: ሃላፊነት ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
              } else if (position.length > 100) {
                positionErrors.push(`ተሳታፊ ${index + 1}: ሃላፊነት ከ100 ፊደላት መብለጥ የለበትም (አሁን: ${position.length})`);
              } else if (!/^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(position)) {
                positionErrors.push(`ተሳታፊ ${index + 1}: የማይፈቀዱ ፊደላት በሃላፊነት`);
              }
            });
            
            if (positionErrors.length === 0) return "❌ Position validation failed";
            
            return `❌ የማይሰሩ የሃላፊነት መዝገቦች / Invalid positions:\n${positionErrors.map(pos => `• ${pos}`).join('\n')}`;
          }
        },
        {
          // Validate signature format if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(participant => {
              if (!participant || !participant.signature || typeof participant.signature !== 'string') return true;
              
              const signature = participant.signature.trim();
              if (signature === '') return true;
              
              return signature.length >= 2 && signature.length <= 100;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Signature validation error";
            
            const signatureErrors = [];
            
            value.forEach((participant, index) => {
              if (participant && participant.signature && participant.signature.trim() !== '') {
                const signature = participant.signature.trim();
                if (signature.length < 2) {
                  signatureErrors.push(`ተሳታፊ ${index + 1}: ፊርማ ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
                } else if (signature.length > 100) {
                  signatureErrors.push(`ተሳታፊ ${index + 1}: ፊርማ ከ100 ፊደላት መብለጥ የለበትም (አሁን: ${signature.length})`);
                }
              }
            });
            
            if (signatureErrors.length === 0) return "❌ Signature validation failed";
            
            return `❌ የፊርማ ስህተቶች / Signature errors:\n${signatureErrors.map(sig => `• ${sig}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "የስብሰባው ተሳታፊዎች / Meeting Participants List",
      rows: [
        {
          type: "meeting-meta-row",
          fields: [
            { labelAm: "የስብሰባው ተሳታፊዎች:", labelEn: "The participants of the meeting", name: "meetingParticipants"},
            { labelAm: "ቦታ:", labelEn: "Place", name: "meetingPlace" }
          ]
        },
        {
          type: "meeting-time-row",
          dateField: { labelAm: "የስብሰባው ቀን:", labelEn: "Date of meeting", name: "meetingDate" },
          timeField: { labelAm: "ሰዓት:", labelEn: "Time", name: "meetingTime" },
        },
        {
          type: "participants-table",
          name: "participantsList",
          headers: [
            { am: "ተ.ቁ.", en: "S.N" },
            { am: "ስም", en: "Name" },
            { am: "ጾታ", en: "Gender" },
            { am: "የስራ ክፍል", en: "Department" },
            { am: "ሃላፊነት", en: "Position" },
            { am: "ስልክ ቁጥር", en: "Phone No" },
            { am: "ኢሜል", en: "Email" },
            { am: "ፊርማ", en: "Signature" }
          ]
        }
      ]
    }
  ]
};