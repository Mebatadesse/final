// In your form definitions file
export const PROCESS_REGISTRATION  = {
    sections: [
      {
        rows: [
          {
            type: 'process-registration-form',
            name: 'process_registration'
          }
        ]
      }
    ]
  };
  // Default data
  export const FORM57_DEFAULT_DATA = {
    process_registration: {
      currentStep: 1,
      processTitle: '',
      registrationDate: '',
      description: '',
      scope: '',
      ownerName: '',
      ownerDept: '',
      ownerPos: '',
      phone: '',
      email: '',
      primaryStakeholders: '',
      secondaryStakeholders: '',
      processSteps: ['', '', ''],
      processDiagram: null,
      personnel: '',
      tools: '',
      budget: '',
      compliance: '',
      policies: '',
      effectiveDate: '',
      changeMgmt: '',
      notes: '',
      attachments: ''
    }
  };