-- Web3Ladies — Join Community form: country dropdown, separate "Current role" and
-- "Area of interest" fields (team feedback, 2026-12-01). Safe to re-run.
update public.form_configs
set fields = '[
  {
    "name": "name",
    "type": "text",
    "label": "Full name",
    "order": 0,
    "required": true,
    "placeholder": "Full name"
  },
  {
    "name": "email",
    "type": "email",
    "label": "Email",
    "order": 1,
    "required": true,
    "placeholder": "Email"
  },
  {
    "name": "country",
    "type": "country",
    "label": "Country of Residence",
    "order": 2,
    "required": true,
    "placeholder": "Country of Residence"
  },
  {
    "name": "role",
    "type": "text",
    "label": "Current role",
    "order": 3,
    "required": true,
    "placeholder": "Current role"
  },
  {
    "name": "interest",
    "type": "select",
    "label": "Area of interest",
    "order": 4,
    "options": [
      "Artificial Intelligence",
      "Blockchain Development",
      "Software Engineering",
      "Product Management",
      "Product Design",
      "Content Writing",
      "Others"
    ],
    "required": true,
    "placeholder": "Area of interest"
  },
  {
    "name": "why",
    "type": "textarea",
    "label": "Why do you want to join Web3Ladies?",
    "order": 5,
    "required": true,
    "placeholder": "Why would you like to join Web3ladies?"
  },
  {
    "name": "level_of_knowledge",
    "type": "select",
    "label": "What is your level of knowledge in Blockchain/AI?",
    "order": 6,
    "options": [
      "Beginner",
      "Intermediate",
      "Expert"
    ],
    "required": true,
    "placeholder": "What is your level of knowledge in Blockchain/AI?"
  },
  {
    "name": "how_did_you_hear",
    "type": "select",
    "label": "How did you hear about Web3ladies?",
    "order": 7,
    "options": [
      "Through a Friend ",
      "Word of Mouth ",
      "Twitter ",
      "LinkedIn ",
      "Instagram ",
      "Google Search ",
      "Web3ladies Website ",
      "Facebook ",
      "Other"
    ],
    "required": true,
    "placeholder": "How did you hear about Web3ladies?"
  },
  {
    "name": "acknowledgement",
    "type": "select",
    "label": "Acknowledgement",
    "order": 8,
    "options": [
      "Yes ",
      "No"
    ],
    "required": true,
    "placeholder": " You also acknowledge your willingness to be a member of our community and plan to adhere to laid down rules and code of conduct. "
  }
]'::jsonb
where form_type = 'community';
