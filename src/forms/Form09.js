export const RISK_ASSESSMENT = {
    formId: 'RISK_ASSESSMENT',
    formName: 'Risk Assessment Form',
    formType: 'risk',
    
    // 🔴 NEW: Validation configuration
    validation: {
      // 1. Required fields
      requiredFields: [
        'risk_assessment'
      ],
      
      // 2. Custom validation rules
      customRules: [
        {
          // Rule 1: At least one risk category must have entries
          validate: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return false;
            
            const categories = ['Operational', 'Financial', 'Compliance', 'Strategic', 'Reputational', 'Technical'];
            
            return categories.some(category => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return false;
              
              // Check if category has at least one risk entry
              return categoryData.some(risk => 
                risk && typeof risk === 'object' && 
                (risk.risk || risk.likelihood || risk.impact || risk.mitigation)
              );
            });
          },
          message: "❌ At least one risk category must have entries"
        },
        {
          // Rule 2: Validate each risk entry that has data
          validate: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return true;
            
            const categories = ['Operational', 'Financial', 'Compliance', 'Strategic', 'Reputational', 'Technical'];
            
            return categories.every(category => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return true;
              
              return categoryData.every((risk, index) => {
                if (!risk || typeof risk !== 'object') return true;
                
                // Check if this entry has any data
                const hasData = Object.values(risk).some(value => 
                  value && typeof value === 'string' && value.trim() !== ''
                );
                
                if (!hasData) return true; // Skip empty entries
                
                // Required fields for non-empty entries
                const requiredFields = ['risk', 'likelihood', 'impact'];
                
                return requiredFields.every(field => {
                  const fieldValue = risk[field];
                  return fieldValue && 
                         typeof fieldValue === 'string' && 
                         fieldValue.trim() !== '';
                });
              });
            });
          },
          message: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return "❌ Risk assessment data is invalid";
            
            const incompleteEntries = [];
            const categoryLabels = {
              'Operational': 'Operational Risks',
              'Financial': 'Financial Risks',
              'Compliance': 'Compliance Risks',
              'Strategic': 'Strategic Risks',
              'Reputational': 'Reputational Risks',
              'Technical': 'Technical Risks'
            };
            
            Object.entries(categoryLabels).forEach(([category, label]) => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return;
              
              categoryData.forEach((risk, index) => {
                if (!risk || typeof risk !== 'object') return;
                
                // Check if entry has any data
                const hasData = Object.values(risk).some(value => 
                  value && typeof value === 'string' && value.trim() !== ''
                );
                
                if (!hasData) return; // Skip empty entries
                
                // Check required fields
                const requiredFields = ['risk', 'likelihood', 'impact'];
                const missingFields = [];
                
                requiredFields.forEach(field => {
                  const fieldValue = risk[field];
                  if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                    const fieldNames = {
                      'risk': 'Risk Description',
                      'likelihood': 'Likelihood',
                      'impact': 'Impact',
                      'mitigation': 'Mitigation Strategy'
                    };
                    missingFields.push(fieldNames[field] || field);
                  }
                });
                
                if (missingFields.length > 0) {
                  incompleteEntries.push(`${label}, Entry ${index + 1}: Missing ${missingFields.join(', ')}`);
                }
              });
            });
            
            if (incompleteEntries.length === 0) return "❌ Risk entry validation failed";
            
            return `❌ Incomplete risk entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
          }
        },
        {
          // Rule 3: Validate likelihood and impact ratings
          validate: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return true;
            
            const validLikelihoods = ['Low', 'Medium', 'High', 'Very High'];
            const validImpacts = ['Low', 'Medium', 'High', 'Critical'];
            
            const categories = ['Operational', 'Financial', 'Compliance', 'Strategic', 'Reputational', 'Technical'];
            
            return categories.every(category => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return true;
              
              return categoryData.every(risk => {
                if (!risk || typeof risk !== 'object') return true;
                
                // Validate likelihood
                if (risk.likelihood && risk.likelihood.trim() !== '') {
                  if (!validLikelihoods.includes(risk.likelihood.trim())) {
                    return false;
                  }
                }
                
                // Validate impact
                if (risk.impact && risk.impact.trim() !== '') {
                  if (!validImpacts.includes(risk.impact.trim())) {
                    return false;
                  }
                }
                
                return true;
              });
            });
          },
          message: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return "❌ Risk rating validation error";
            
            const invalidRatings = [];
            const categoryLabels = {
              'Operational': 'Operational Risks',
              'Financial': 'Financial Risks',
              'Compliance': 'Compliance Risks',
              'Strategic': 'Strategic Risks',
              'Reputational': 'Reputational Risks',
              'Technical': 'Technical Risks'
            };
            
            const validLikelihoods = ['Low', 'Medium', 'High', 'Very High'];
            const validImpacts = ['Low', 'Medium', 'High', 'Critical'];
            
            Object.entries(categoryLabels).forEach(([category, label]) => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return;
              
              categoryData.forEach((risk, index) => {
                if (!risk || typeof risk !== 'object') return;
                
                // Validate likelihood
                if (risk.likelihood && risk.likelihood.trim() !== '') {
                  if (!validLikelihoods.includes(risk.likelihood.trim())) {
                    invalidRatings.push(`${label}, Entry ${index + 1}: Invalid likelihood "${risk.likelihood}" (valid: Low, Medium, High, Very High)`);
                  }
                }
                
                // Validate impact
                if (risk.impact && risk.impact.trim() !== '') {
                  if (!validImpacts.includes(risk.impact.trim())) {
                    invalidRatings.push(`${label}, Entry ${index + 1}: Invalid impact "${risk.impact}" (valid: Low, Medium, High, Critical)`);
                  }
                }
              });
            });
            
            if (invalidRatings.length === 0) return "❌ Invalid risk ratings";
            
            return `❌ Invalid risk ratings:\n${invalidRatings.map(rating => `• ${rating}`).join('\n')}`;
          }
        },
        {
          // Rule 4: Validate risk description length
          validate: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return true;
            
            const categories = ['Operational', 'Financial', 'Compliance', 'Strategic', 'Reputational', 'Technical'];
            
            return categories.every(category => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return true;
              
              return categoryData.every(risk => {
                if (!risk || !risk.risk || typeof risk.risk !== 'string') return true;
                return risk.risk.trim().length <= 500;
              });
            });
          },
          message: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return "❌ Risk description validation error";
            
            const longDescriptions = [];
            const categoryLabels = {
              'Operational': 'Operational Risks',
              'Financial': 'Financial Risks',
              'Compliance': 'Compliance Risks',
              'Strategic': 'Strategic Risks',
              'Reputational': 'Reputational Risks',
              'Technical': 'Technical Risks'
            };
            
            Object.entries(categoryLabels).forEach(([category, label]) => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return;
              
              categoryData.forEach((risk, index) => {
                if (risk && risk.risk && risk.risk.length > 500) {
                  longDescriptions.push(`${label}, Entry ${index + 1}: ${risk.risk.length} characters (max: 500)`);
                }
              });
            });
            
            if (longDescriptions.length === 0) return "❌ Risk description validation failed";
            
            return `❌ Risk descriptions too long:\n${longDescriptions.map(desc => `• ${desc}`).join('\n')}`;
          }
        },
        {
          // Rule 5: Validate mitigation strategy length
          validate: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return true;
            
            const categories = ['Operational', 'Financial', 'Compliance', 'Strategic', 'Reputational', 'Technical'];
            
            return categories.every(category => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return true;
              
              return categoryData.every(risk => {
                if (!risk || !risk.mitigation || typeof risk.mitigation !== 'string') return true;
                return risk.mitigation.trim().length <= 1000;
              });
            });
          },
          message: (formData) => {
            const riskData = formData.risk_assessment;
            if (!riskData || typeof riskData !== 'object') return "❌ Mitigation strategy validation error";
            
            const longMitigations = [];
            const categoryLabels = {
              'Operational': 'Operational Risks',
              'Financial': 'Financial Risks',
              'Compliance': 'Compliance Risks',
              'Strategic': 'Strategic Risks',
              'Reputational': 'Reputational Risks',
              'Technical': 'Technical Risks'
            };
            
            Object.entries(categoryLabels).forEach(([category, label]) => {
              const categoryData = riskData[category];
              if (!categoryData || !Array.isArray(categoryData)) return;
              
              categoryData.forEach((risk, index) => {
                if (risk && risk.mitigation && risk.mitigation.length > 1000) {
                  longMitigations.push(`${label}, Entry ${index + 1}: ${risk.mitigation.length} characters (max: 1000)`);
                }
              });
            });
            
            if (longMitigations.length === 0) return "❌ Mitigation strategy validation failed";
            
            return `❌ Mitigation strategies too long:\n${longMitigations.map(mit => `• ${mit}`).join('\n')}`;
          }
        }
      ],
      
      // 3. Field-specific validators
      fieldValidators: {
        risk_assessment: [
          {
            // Validate maximum entries per category
            validate: (value, formData) => {
              if (!value || typeof value !== 'object') return true;
              
              const categories = ['Operational', 'Financial', 'Compliance', 'Strategic', 'Reputational', 'Technical'];
              
              return categories.every(category => {
                const categoryData = value[category];
                if (!categoryData || !Array.isArray(categoryData)) return true;
                
                // Maximum 10 risks per category
                return categoryData.length <= 10;
              });
            },
            message: (value, formData) => {
              if (!value || typeof value !== 'object') return "❌ Risk entries validation error";
              
              const tooManyEntries = [];
              const categoryLabels = {
                'Operational': 'Operational Risks',
                'Financial': 'Financial Risks',
                'Compliance': 'Compliance Risks',
                'Strategic': 'Strategic Risks',
                'Reputational': 'Reputational Risks',
                'Technical': 'Technical Risks'
              };
              
              Object.entries(categoryLabels).forEach(([category, label]) => {
                const categoryData = value[category];
                if (categoryData && Array.isArray(categoryData) && categoryData.length > 10) {
                  tooManyEntries.push(`${label}: ${categoryData.length} entries (max: 10)`);
                }
              });
              
              if (tooManyEntries.length === 0) return "❌ Too many risk entries";
              
              return `❌ Maximum 10 risks per category:\n${tooManyEntries.map(entry => `• ${entry}`).join('\n')}`;
            }
          },
          {
            // Validate risk scores calculation
            validate: (value, formData) => {
              if (!value || typeof value !== 'object') return true;
              
              const likelihoodScore = {
                'Low': 1,
                'Medium': 2,
                'High': 3,
                'Very High': 4
              };
              
              const impactScore = {
                'Low': 1,
                'Medium': 2,
                'High': 3,
                'Critical': 4
              };
              
              const categories = ['Operational', 'Financial', 'Compliance', 'Strategic', 'Reputational', 'Technical'];
              
              return categories.every(category => {
                const categoryData = value[category];
                if (!categoryData || !Array.isArray(categoryData)) return true;
                
                return categoryData.every(risk => {
                  if (!risk || typeof risk !== 'object') return true;
                  
                  // If both likelihood and impact are provided, they should be valid
                  if (risk.likelihood && risk.impact) {
                    const likelihood = risk.likelihood.trim();
                    const impact = risk.impact.trim();
                    
                    if (likelihoodScore[likelihood] && impactScore[impact]) {
                      const riskScore = likelihoodScore[likelihood] * impactScore[impact];
                      // Risk score should be between 1-16
                      return riskScore >= 1 && riskScore <= 16;
                    }
                  }
                  
                  return true;
                });
              });
            },
            message: "❌ Invalid risk score calculation. Please check likelihood and impact ratings."
          }
        ]
      }
    },
    
    // Existing sections array
    sections: [
      {
        rows: [
          {
            type: 'risk-assessment',
            name: 'risk_assessment',
            categories: [
              { name: 'Operational', description: 'Risks related to daily operations' },
              { name: 'Financial', description: 'Risks related to financial management' },
              { name: 'Compliance', description: 'Risks related to legal compliance' },
              { name: 'Strategic', description: 'Risks related to strategic objectives' },
              { name: 'Reputational', description: 'Risks related to organizational reputation' },
              { name: 'Technical', description: 'Risks related to technology systems' }
            ]
          }
        ]
      }
    ]
  };