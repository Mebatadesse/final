export const DISCIPLINE_WITNESS = {
    formId: 'FORM_22',
    formName: 'Witness Summons',
    formType: 'legal',
    
    // 🔴 NEW: Enhanced Validation configuration
    validation: {
      // 1. Required fields - all essential witness summons information
      requiredFields: [
        'summonsDate', 'recipientName', 'orgName', 'defendantName', 
        'year', 'caseTitle', 'witnessType', 'appearDate', 'appearPlace', 'appearTime'
      ],
      
      // 2. Custom validation rules
      customRules: [
        {
          // Rule 1: Validate date formats and sequence
          validate: (formData) => {
            const summonsDate = formData.summonsDate;
            const appearDate = formData.appearDate;
            
            if (!summonsDate || !appearDate) return true;
            
            const summons = new Date(summonsDate);
            const appearance = new Date(appearDate);
            
            // Summons date should be before or same as appearance date
            if (summons > appearance) {
              return false;
            }
            
            // Check if dates are valid
            return !isNaN(summons.getTime()) && !isNaN(appearance.getTime());
          },
          message: (formData) => {
            const summonsDate = formData.summonsDate;
            const appearDate = formData.appearDate;
            
            if (!summonsDate || !appearDate) {
              return "❌ Both summons date and appearance date are required";
            }
            
            const summons = new Date(summonsDate);
            const appearance = new Date(appearDate);
            
            if (isNaN(summons.getTime())) {
              return `❌ Invalid summons date: "${summonsDate}"`;
            }
            
            if (isNaN(appearance.getTime())) {
              return `❌ Invalid appearance date: "${appearDate}"`;
            }
            
            if (summons > appearance) {
              return `❌ Summons date (${summonsDate}) cannot be after appearance date (${appearDate})`;
            }
            
            return "❌ Date validation failed";
          }
        },
        {
          // Rule 2: Validate year format (Ethiopian calendar year)
          validate: (formData) => {
            const year = formData.year;
            if (!year) return false;
            
            // Ethiopian year validation (roughly 2016+ in Gregorian = 2008+ in Ethiopian)
            const yearNum = parseInt(year);
            return !isNaN(yearNum) && yearNum >= 2000 && yearNum <= 2100;
          },
          message: (formData) => {
            const year = formData.year;
            if (!year) return "❌ Year is required";
            
            const yearNum = parseInt(year);
            if (isNaN(yearNum)) {
              return `❌ Year must be a valid number: "${year}"`;
            }
            
            if (yearNum < 2000 || yearNum > 2100) {
              return `❌ Year must be between 2000-2100 (Ethiopian calendar): "${year}"`;
            }
            
            return "❌ Year validation failed";
          }
        },
        {
          // Rule 3: Validate time format
          validate: (formData) => {
            const appearTime = formData.appearTime;
            if (!appearTime) return true;
            
            // Accept HH:MM format (24-hour or 12-hour with AM/PM)
            const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$|^([0-1]?[0-9]):[0-5][0-9]\s?(AM|PM|am|pm)$/;
            return timeRegex.test(appearTime.trim());
          },
          message: (formData) => {
            const appearTime = formData.appearTime;
            if (!appearTime) return "❌ Appearance time is required";
            
            return `❌ Invalid time format: "${appearTime}". Use HH:MM or HH:MM AM/PM format`;
          }
        },
        {
          // Rule 4: Validate witness type
          validate: (formData) => {
            const witnessType = formData.witnessType;
            if (!witnessType) return false;
            
            const validTypes = ['ዋና', 'ተቃዋሚ', 'ማስረጃ', 'የደምብ', 'ተጨማሪ', 'አጋራ'];
            const amharicTypes = validTypes; // Amharic witness types
            
            return amharicTypes.includes(witnessType.trim()) || 
                   ['Principal', 'Defense', 'Evidence', 'Supporting', 'Additional', 'Joint'].includes(witnessType.trim());
          },
          message: (formData) => {
            const witnessType = formData.witnessType;
            if (!witnessType) return "❌ Witness type is required";
            
            const validAmharicTypes = ['ዋና', 'ተቃዋሚ', 'ማስረጃ', 'የደምብ', 'ተጨማሪ', 'አጋራ'];
            const validEnglishTypes = ['Principal', 'Defense', 'Evidence', 'Supporting', 'Additional', 'Joint'];
            
            return `❌ Invalid witness type: "${witnessType}". Valid types: ${[...validAmharicTypes, ...validEnglishTypes].join(', ')}`;
          }
        }
      ],
      
      // 3. Field-specific validators
      fieldValidators: {
        summonsDate: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const date = new Date(value);
              return !isNaN(date.getTime()) && date <= new Date();
            },
            message: (value) => {
              if (!value) return "❌ Summons date is required";
              
              const date = new Date(value);
              if (isNaN(date.getTime())) {
                return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
              }
              
              if (date > new Date()) {
                return "❌ Summons date cannot be in the future";
              }
              
              return "❌ Summons date validation failed";
            }
          }
        ],
        recipientName: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const trimmed = value.trim();
              // Should be a name (at least first and last name or title + name)
              const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
              return nameParts.length >= 2 && trimmed.length >= 4;
            },
            message: (value) => {
              if (!value) return "❌ Recipient name is required";
              
              const trimmed = value.trim();
              if (trimmed.length < 4) {
                return "❌ Recipient name must be at least 4 characters";
              }
              
              const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
              if (nameParts.length < 2) {
                return "❌ Recipient name should include at least first and last name";
              }
              
              return "❌ Recipient name validation failed";
            }
          }
        ],
        orgName: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const trimmed = value.trim();
              return trimmed.length >= 2 && trimmed.length <= 100;
            },
            message: (value) => {
              if (!value) return "❌ Organization name is required";
              
              const trimmed = value.trim();
              if (trimmed.length < 2) {
                return "❌ Organization name must be at least 2 characters";
              }
              
              if (trimmed.length > 100) {
                return `❌ Organization name cannot exceed 100 characters (current: ${trimmed.length})`;
              }
              
              return "❌ Organization name validation failed";
            }
          }
        ],
        defendantName: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const trimmed = value.trim();
              // Should be a name (at least first and last name or title + name)
              const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
              return nameParts.length >= 2 && trimmed.length >= 4;
            },
            message: (value) => {
              if (!value) return "❌ Defendant name is required";
              
              const trimmed = value.trim();
              if (trimmed.length < 4) {
                return "❌ Defendant name must be at least 4 characters";
              }
              
              const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
              if (nameParts.length < 2) {
                return "❌ Defendant name should include at least first and last name";
              }
              
              return "❌ Defendant name validation failed";
            }
          }
        ],
        caseTitle: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const trimmed = value.trim();
              return trimmed.length >= 5 && trimmed.length <= 200;
            },
            message: (value) => {
              if (!value) return "❌ Case title is required";
              
              const trimmed = value.trim();
              if (trimmed.length < 5) {
                return "❌ Case title must be at least 5 characters";
              }
              
              if (trimmed.length > 200) {
                return `❌ Case title cannot exceed 200 characters (current: ${trimmed.length})`;
              }
              
              return "❌ Case title validation failed";
            }
          }
        ],
        appearDate: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const date = new Date(value);
              return !isNaN(date.getTime());
            },
            message: (value) => {
              if (!value) return "❌ Appearance date is required";
              
              const date = new Date(value);
              if (isNaN(date.getTime())) {
                return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
              }
              
              return "❌ Appearance date validation failed";
            }
          }
        ],
        appearPlace: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const trimmed = value.trim();
              return trimmed.length >= 5 && trimmed.length <= 150;
            },
            message: (value) => {
              if (!value) return "❌ Appearance place is required";
              
              const trimmed = value.trim();
              if (trimmed.length < 5) {
                return "❌ Appearance place must be at least 5 characters";
              }
              
              if (trimmed.length > 150) {
                return `❌ Appearance place cannot exceed 150 characters (current: ${trimmed.length})`;
              }
              
              return "❌ Appearance place validation failed";
            }
          }
        ],
        appearTime: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const trimmed = value.trim();
              const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$|^([0-1]?[0-9]):[0-5][0-9]\s?(AM|PM|am|pm)$/;
              return timeRegex.test(trimmed);
            },
            message: (value) => {
              if (!value) return "❌ Appearance time is required";
              
              return `❌ Invalid time format: "${value}". Use HH:MM or HH:MM AM/PM format`;
            }
          }
        ],
        witnessType: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const trimmed = value.trim();
              const validAmharicTypes = ['ዋና', 'ተቃዋሚ', 'ማስረጃ', 'የደምብ', 'ተጨማሪ', 'አጋራ'];
              const validEnglishTypes = ['Principal', 'Defense', 'Evidence', 'Supporting', 'Additional', 'Joint'];
              
              return validAmharicTypes.includes(trimmed) || 
                     validEnglishTypes.includes(trimmed);
            },
            message: (value) => {
              if (!value) return "❌ Witness type is required";
              
              const validAmharicTypes = ['ዋና', 'ተቃዋሚ', 'ማስረጃ', 'የደምብ', 'ተጨማሪ', 'አጋራ'];
              const validEnglishTypes = ['Principal', 'Defense', 'Evidence', 'Supporting', 'Additional', 'Joint'];
              const allTypes = [...validAmharicTypes, ...validEnglishTypes];
              
              return `❌ Invalid witness type: "${value}". Valid types: ${allTypes.join(', ')}`;
            }
          }
        ],
        year: [
          {
            validate: (value) => {
              if (!value) return false;
              
              const yearNum = parseInt(value);
              return !isNaN(yearNum) && yearNum >= 2000 && yearNum <= 2100;
            },
            message: (value) => {
              if (!value) return "❌ Year is required";
              
              const yearNum = parseInt(value);
              if (isNaN(yearNum)) {
                return `❌ Year must be a valid number: "${value}"`;
              }
              
              if (yearNum < 2000 || yearNum > 2100) {
                return `❌ Year must be between 2000-2100 (Ethiopian calendar): "${value}"`;
              }
              
              return "❌ Year validation failed";
            }
          }
        ]
      }
    },
    
    sections: [
      {
        rows: [
          {
            type: "witness-summons-final",
            labels: {
              dateLabel: "ቀን",
              recipientLabel: "ለአቶ",
              title: "የምስክር መጥሪያ",
              orgPrefix: "የኢመደአ",
              defendantPrefix: "በአቶ/ወ/ሮ",
              byWayOf: "በኩል በ",
              yearSuffix: "ዓ/ም",
              caseSuffix: "ላይ ላቀረቡት ክስ የ",
              witnessSuffix: "ምስክር",
              statusSuffix: "ሆነው ቀርበዋል ። በመሆኑም",
              dayLabel: "ቀን",
              placeLabel: "ቦታ",
              timeLabel: "ሰዓት",
              footer: "የዲሲፕሊን ኮሚቴ ሰብሳቢ"
            }
          }
        ]
      }
    ]
  };