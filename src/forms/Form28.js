export const FILE_CODING = {
  formId: "FORM_28",
  formName: "File Spine Label Coding",
  formType: "file-coding",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields - all segments are required
    requiredFields: [
      'fileSpine'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate complete file spine data structure
        validate: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || typeof fileSpine !== 'object') return false;
          
          // Check all required segments exist
          const requiredSegments = ['category', 'classification', 'serial', 'year'];
          return requiredSegments.every(segment => 
            fileSpine[segment] && 
            typeof fileSpine[segment] === 'string' && 
            fileSpine[segment].trim() !== ''
          );
        },
        message: "❌ All file spine segments must be completed"
      },
      {
        // Rule 2: Validate category format (usually organizational code)
        validate: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || typeof fileSpine !== 'object') return true;
          
          const category = fileSpine.category;
          if (!category) return false;
          
          const trimmed = category.trim();
          // Typically 2-10 characters, uppercase, alphanumeric
          return /^[A-Z0-9]{2,10}$/.test(trimmed);
        },
        message: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || !fileSpine.category) return "❌ Category is required";
          
          const category = fileSpine.category.trim();
          if (!/^[A-Z0-9]{2,10}$/.test(category)) {
            return `❌ Invalid category format: "${category}". Must be 2-10 uppercase alphanumeric characters`;
          }
          
          return "❌ Category validation failed";
        }
      },
      {
        // Rule 3: Validate classification code format
        validate: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || typeof fileSpine !== 'object') return true;
          
          const classification = fileSpine.classification;
          if (!classification) return false;
          
          const trimmed = classification.trim();
          // Usually 2-digit numeric classification code
          return /^\d{2}$/.test(trimmed) || /^[A-Z0-9]{1,5}$/.test(trimmed);
        },
        message: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || !fileSpine.classification) return "❌ Classification code is required";
          
          const classification = fileSpine.classification.trim();
          if (!/^\d{2}$/.test(classification) && !/^[A-Z0-9]{1,5}$/.test(classification)) {
            return `❌ Invalid classification code: "${classification}". Must be 2 digits or 1-5 alphanumeric characters`;
          }
          
          return "❌ Classification validation failed";
        }
      },
      {
        // Rule 4: Validate serial number format
        validate: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || typeof fileSpine !== 'object') return true;
          
          const serial = fileSpine.serial;
          if (!serial) return false;
          
          const trimmed = serial.trim();
          // Usually 3-4 digit numeric serial
          return /^\d{3,4}$/.test(trimmed) || /^[A-Z0-9]{1,6}$/.test(trimmed);
        },
        message: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || !fileSpine.serial) return "❌ Serial number is required";
          
          const serial = fileSpine.serial.trim();
          if (!/^\d{3,4}$/.test(serial) && !/^[A-Z0-9]{1,6}$/.test(serial)) {
            return `❌ Invalid serial number: "${serial}". Must be 3-4 digits or 1-6 alphanumeric characters`;
          }
          
          return "❌ Serial number validation failed";
        }
      },
      {
        // Rule 5: Validate year format
        validate: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || typeof fileSpine !== 'object') return true;
          
          const year = fileSpine.year;
          if (!year) return false;
          
          const trimmed = year.trim();
          const yearNum = parseInt(trimmed);
          
          // Valid year range: 2000-2100 (Gregorian) or 2000-2100 (Ethiopian)
          return !isNaN(yearNum) && yearNum >= 2000 && yearNum <= 2100;
        },
        message: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || !fileSpine.year) return "❌ Year is required";
          
          const year = fileSpine.year.trim();
          const yearNum = parseInt(year);
          
          if (isNaN(yearNum)) {
            return `❌ Invalid year format: "${year}". Must be a valid year number`;
          }
          
          if (yearNum < 2000 || yearNum > 2100) {
            return `❌ Year must be between 2000-2100: "${year}"`;
          }
          
          return "❌ Year validation failed";
        }
      },
      {
        // Rule 6: Validate unique file coding combination (if needed)
        validate: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || typeof fileSpine !== 'object') return true;
          
          const category = fileSpine.category?.trim() || '';
          const classification = fileSpine.classification?.trim() || '';
          const serial = fileSpine.serial?.trim() || '';
          const year = fileSpine.year?.trim() || '';
          
          // Construct the file code
          const fileCode = `${category}/${classification}/${serial}/${year}`;
          
          // Basic validation: all parts should be present
          return category && classification && serial && year && 
                 fileCode.length >= 10 && fileCode.length <= 30;
        },
        message: (formData) => {
          const fileSpine = formData.fileSpine;
          if (!fileSpine || typeof fileSpine !== 'object') return "❌ File coding validation error";
          
          const category = fileSpine.category?.trim() || '';
          const classification = fileSpine.classification?.trim() || '';
          const serial = fileSpine.serial?.trim() || '';
          const year = fileSpine.year?.trim() || '';
          
          const missingParts = [];
          if (!category) missingParts.push("Category");
          if (!classification) missingParts.push("Classification");
          if (!serial) missingParts.push("Serial");
          if (!year) missingParts.push("Year");
          
          if (missingParts.length > 0) {
            return `❌ Missing file coding parts: ${missingParts.join(', ')}`;
          }
          
          const fileCode = `${category}/${classification}/${serial}/${year}`;
          if (fileCode.length < 10) {
            return `❌ File code is too short: "${fileCode}"`;
          }
          
          if (fileCode.length > 30) {
            return `❌ File code is too long: "${fileCode}"`;
          }
          
          return "❌ File coding combination validation failed";
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      fileSpine: [
        {
          // Validate category format and content
          validate: (value) => {
            if (!value || typeof value !== 'object') return false;
            
            const category = value.category;
            if (!category || typeof category !== 'string') return false;
            
            const trimmed = category.trim();
            return /^[A-Z0-9]{2,10}$/.test(trimmed);
          },
          message: (value) => {
            if (!value || typeof value !== 'object') {
              return "❌ File spine data is invalid";
            }
            
            const category = value.category;
            if (!category || typeof category !== 'string') {
              return "❌ Category is required";
            }
            
            const trimmed = category.trim();
            if (trimmed.length < 2) {
              return "❌ Category must be at least 2 characters";
            }
            
            if (trimmed.length > 10) {
              return `❌ Category cannot exceed 10 characters (current: ${trimmed.length})`;
            }
            
            if (!/^[A-Z0-9]{2,10}$/.test(trimmed)) {
              return "❌ Category must contain only uppercase letters and numbers";
            }
            
            return "❌ Category validation failed";
          }
        },
        {
          // Validate classification code
          validate: (value) => {
            if (!value || typeof value !== 'object') return false;
            
            const classification = value.classification;
            if (!classification || typeof classification !== 'string') return false;
            
            const trimmed = classification.trim();
            return /^\d{2}$/.test(trimmed) || /^[A-Z0-9]{1,5}$/.test(trimmed);
          },
          message: (value) => {
            if (!value || typeof value !== 'object') {
              return "❌ File spine data is invalid";
            }
            
            const classification = value.classification;
            if (!classification || typeof classification !== 'string') {
              return "❌ Classification code is required";
            }
            
            const trimmed = classification.trim();
            if (trimmed.length < 1) {
              return "❌ Classification code must be at least 1 character";
            }
            
            if (trimmed.length > 5) {
              return `❌ Classification code cannot exceed 5 characters (current: ${trimmed.length})`;
            }
            
            if (!/^\d{2}$/.test(trimmed) && !/^[A-Z0-9]{1,5}$/.test(trimmed)) {
              return "❌ Classification code must be numeric (2 digits) or alphanumeric";
            }
            
            return "❌ Classification validation failed";
          }
        },
        {
          // Validate serial number
          validate: (value) => {
            if (!value || typeof value !== 'object') return false;
            
            const serial = value.serial;
            if (!serial || typeof serial !== 'string') return false;
            
            const trimmed = serial.trim();
            return /^\d{3,4}$/.test(trimmed) || /^[A-Z0-9]{1,6}$/.test(trimmed);
          },
          message: (value) => {
            if (!value || typeof value !== 'object') {
              return "❌ File spine data is invalid";
            }
            
            const serial = value.serial;
            if (!serial || typeof serial !== 'string') {
              return "❌ Serial number is required";
            }
            
            const trimmed = serial.trim();
            if (trimmed.length < 1) {
              return "❌ Serial number must be at least 1 character";
            }
            
            if (trimmed.length > 6) {
              return `❌ Serial number cannot exceed 6 characters (current: ${trimmed.length})`;
            }
            
            if (!/^\d{3,4}$/.test(trimmed) && !/^[A-Z0-9]{1,6}$/.test(trimmed)) {
              return "❌ Serial number must be numeric (3-4 digits) or alphanumeric";
            }
            
            return "❌ Serial number validation failed";
          }
        },
        {
          // Validate year
          validate: (value) => {
            if (!value || typeof value !== 'object') return false;
            
            const year = value.year;
            if (!year || typeof year !== 'string') return false;
            
            const trimmed = year.trim();
            const yearNum = parseInt(trimmed);
            
            return !isNaN(yearNum) && yearNum >= 2000 && yearNum <= 2100;
          },
          message: (value) => {
            if (!value || typeof value !== 'object') {
              return "❌ File spine data is invalid";
            }
            
            const year = value.year;
            if (!year || typeof year !== 'string') {
              return "❌ Year is required";
            }
            
            const trimmed = year.trim();
            if (trimmed.length !== 4) {
              return "❌ Year must be exactly 4 digits";
            }
            
            const yearNum = parseInt(trimmed);
            if (isNaN(yearNum)) {
              return `❌ Invalid year: "${trimmed}". Must be a number`;
            }
            
            if (yearNum < 2000) {
              return `❌ Year cannot be before 2000: "${trimmed}"`;
            }
            
            if (yearNum > 2100) {
              return `❌ Year cannot be after 2100: "${trimmed}"`;
            }
            
            return "❌ Year validation failed";
          }
        },
        {
          // Validate overall file code format
          validate: (value) => {
            if (!value || typeof value !== 'object') return false;
            
            const category = value.category?.trim() || '';
            const classification = value.classification?.trim() || '';
            const serial = value.serial?.trim() || '';
            const year = value.year?.trim() || '';
            
            // Construct file code pattern
            const fileCode = `${category}/${classification}/${serial}/${year}`;
            const expectedPattern = /^[A-Z0-9]{2,10}\/[A-Z0-9]{1,5}\/[A-Z0-9]{1,6}\/\d{4}$/;
            
            return expectedPattern.test(fileCode);
          },
          message: (value) => {
            if (!value || typeof value !== 'object') {
              return "❌ File spine data is invalid";
            }
            
            const category = value.category?.trim() || '';
            const classification = value.classification?.trim() || '';
            const serial = value.serial?.trim() || '';
            const year = value.year?.trim() || '';
            
            const fileCode = `${category}/${classification}/${serial}/${year}`;
            
            if (!category || !classification || !serial || !year) {
              return "❌ All file spine segments must be completed";
            }
            
            // Check individual validations
            const errors = [];
            
            if (!/^[A-Z0-9]{2,10}$/.test(category)) {
              errors.push("Category: 2-10 uppercase alphanumeric characters");
            }
            
            if (!/^[A-Z0-9]{1,5}$/.test(classification)) {
              errors.push("Classification: 1-5 alphanumeric characters");
            }
            
            if (!/^[A-Z0-9]{1,6}$/.test(serial)) {
              errors.push("Serial: 1-6 alphanumeric characters");
            }
            
            if (!/^\d{4}$/.test(year) || parseInt(year) < 2000 || parseInt(year) > 2100) {
              errors.push("Year: 4-digit number between 2000-2100");
            }
            
            if (errors.length === 0) return "❌ File code validation failed";
            
            return `❌ Invalid file spine code "${fileCode}":\n${errors.map(error => `• ${error}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "File Spine Label / የፋይል ጀርባ መለያ",
      rows: [
        {
          type: "file-spine-layout",
          name: "fileSpine",
          segments: [
            { 
              id: "category", 
              label: "The First Level Category", 
              subLabel: "Directorates/Centre/Service", 
              placeholder: "INSA",
              fontSize: "28px" 
            },
            { 
              id: "classification", 
              label: "The Second Level Category", 
              subLabel: "Records Classification Code", 
              placeholder: "01",
              fontSize: "28px" 
            },
            { 
              id: "serial", 
              label: "File Serial Number", 
              subLabel: "Unique Number for Each File", 
              placeholder: "001",
              fontSize: "28px" 
            },
            { 
              id: "year", 
              label: "Calendar Year the File Created", 
              subLabel: "", 
              placeholder: "Year",
              fontSize: "20px" 
            }
          ]
        }
      ]
    }
  ]
};