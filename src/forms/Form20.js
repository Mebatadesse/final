export const ROOT_CAUSE_ANALYSIS = {
  formId: 'ROOT_CAUSE_ANALYSIS',
  formName: 'Root Cause Analysis (5 Whys)',
  formType: 'analysis',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields - only the essential ones
    requiredFields: [
      'nonConformityDefinition'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate non-conformity definition is meaningful
        field: 'nonConformityDefinition',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          return trimmed.length >= 10 && trimmed.length <= 500;
        },
        message: (value) => {
          if (!value) {
            return "❌ Non-conformity definition is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 10) {
            return "❌ Non-conformity must be at least 10 characters";
          }
          
          if (trimmed.length > 500) {
            return `❌ Non-conformity cannot exceed 500 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Non-conformity validation failed";
        }
      },
      {
        // Rule 2: At least the first "Why" question should be answered
        validate: (formData) => {
          const why1 = formData.why1;
          const because1 = formData.because1;
          
          // First why/because pair should be filled if any why/because is filled
          const anyWhyFilled = formData.why1 || formData.why2 || formData.why3 || 
                              formData.why4 || formData.why5;
          const anyBecauseFilled = formData.because1 || formData.because2 || formData.because3 || 
                                  formData.because4 || formData.because5;
          
          // If any why or because is filled, first pair must be complete
          if (anyWhyFilled || anyBecauseFilled) {
            return why1 && typeof why1 === 'string' && why1.trim() !== '' &&
                   because1 && typeof because1 === 'string' && because1.trim() !== '';
          }
          
          return true; // No whys filled is acceptable
        },
        message: (formData) => {
          const why1 = formData.why1;
          const because1 = formData.because1;
          
          const anyWhyFilled = formData.why1 || formData.why2 || formData.why3 || 
                              formData.why4 || formData.why5;
          const anyBecauseFilled = formData.because1 || formData.because2 || formData.because3 || 
                                  formData.because4 || formData.because5;
          
          if ((anyWhyFilled || anyBecauseFilled) && 
              (!why1 || !because1 || why1.trim() === '' || because1.trim() === '')) {
            return "❌ First 'Why' and 'Because' must both be filled if starting analysis";
          }
          
          return "❌ First why/because pair validation failed";
        }
      },
      {
        // Rule 3: Validate that answers follow logical sequence (if provided)
        validate: (formData) => {
          // Only validate if user has provided multiple whys
          const whys = [
            { value: formData.why1, because: formData.because1 },
            { value: formData.why2, because: formData.because2 },
            { value: formData.why3, because: formData.because3 },
            { value: formData.why4, because: formData.because4 },
            { value: formData.why5, because: formData.because5 }
          ];
          
          // Check for gaps in the sequence
          for (let i = 0; i < whys.length; i++) {
            const current = whys[i];
            const hasCurrent = current.value && current.value.trim() !== '';
            
            // If this why is filled but the previous one isn't, it's a gap
            if (i > 0 && hasCurrent) {
              const previous = whys[i-1];
              const hasPrevious = previous.value && previous.value.trim() !== '';
              
              if (!hasPrevious) {
                return false; // Gap found
              }
            }
          }
          
          return true;
        },
        message: (formData) => {
          const whys = [
            { value: formData.why1, because: formData.because1 },
            { value: formData.why2, because: formData.because2 },
            { value: formData.why3, because: formData.because3 },
            { value: formData.why4, because: formData.because4 },
            { value: formData.why5, because: formData.because5 }
          ];
          
          const gaps = [];
          
          for (let i = 0; i < whys.length; i++) {
            const current = whys[i];
            const hasCurrent = current.value && current.value.trim() !== '';
            
            if (i > 0 && hasCurrent) {
              const previous = whys[i-1];
              const hasPrevious = previous.value && previous.value.trim() !== '';
              
              if (!hasPrevious) {
                gaps.push(`Why ${i+1} is filled but Why ${i} is empty`);
              }
            }
          }
          
          if (gaps.length === 0) return "❌ Why sequence validation failed";
          
          return `❌ Gaps in 5 Whys sequence:\n${gaps.map(gap => `• ${gap}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators (simplified - just basic format checks)
    fieldValidators: {
      nonConformityDefinition: [
        {
          validate: (value) => {
            if (!value) return true;
            const trimmed = value.trim();
            // Should describe a problem
            const problemWords = trimmed.split(/\s+/).filter(word => word.length > 0);
            return problemWords.length >= 3;
          },
          message: "❌ Non-conformity should describe the problem clearly (at least 3 words)"
        }
      ],
      why1: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            // Should be a question about why something happened
            const trimmed = value.trim().toLowerCase();
            return trimmed.includes('why') || trimmed.endsWith('?');
          },
          message: "❌ First 'Why' should be a question about the cause"
        }
      ],
      because1: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Because' answer should be at least 3 characters"
        }
      ],
      why2: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Why' should be at least 3 characters"
        }
      ],
      because2: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Because' answer should be at least 3 characters"
        }
      ],
      why3: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Why' should be at least 3 characters"
        }
      ],
      because3: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Because' answer should be at least 3 characters"
        }
      ],
      why4: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Why' should be at least 3 characters"
        }
      ],
      because4: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Because' answer should be at least 3 characters"
        }
      ],
      why5: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Why' should be at least 3 characters"
        }
      ],
      because5: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            const trimmed = value.trim();
            return trimmed.length >= 3;
          },
          message: "❌ 'Because' answer should be at least 3 characters"
        }
      ]
    }
  },
  
  // Existing sections array
  sections: [
    {
      sectionId: "five_whys_instruction",
      rows: [
        { 
          type: "instruction-block", 
          title: "Instruction:",
          content: [
            "1. Define the Non-conformity: Start by clearly stating the specific issue you're trying to solve.",
            "2. Ask \"Why\" Five Times (or less): Begin with the problem statement and ask \"Why\" this problem happened.",
            "   ◦ Write down the answer clearly below the problem statement.",
            "   ◦ Based on the answer to the first \"Why,\" ask another \"Why\" question about that answer.",
            "   ◦ Continue asking \"Why\" and recording the answers until you reach the root cause.",
            "3. Identify the Root Cause: The root cause should be the underlying reason for the problem, not just a symptom."
          ]
        }
      ]
    },
    {
      sectionId: "five_whys_main",
      rows: [
        { type: "instruction", label: "5 Whys Technique" },
        { type: "audit-details-row", name: "nonConformityDefinition", label: "Non-Conformity:", isTextarea: true },
        // Repeating pairs for the 5 Whys analysis
        { type: "why-because-pair", number: 1, whyName: "why1", becauseName: "because1" },
        { type: "why-because-pair", number: 2, whyName: "why2", becauseName: "because2" },
        { type: "why-because-pair", number: 3, whyName: "why3", becauseName: "because3" },
        { type: "why-because-pair", number: 4, whyName: "why4", becauseName: "because4" },
        { type: "why-because-pair", number: 5, whyName: "why5", becauseName: "because5" }
      ]
    }
  ]
};