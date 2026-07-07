export const dummyMessagesByConversation = {
  conv_1: [
    {
      id: "m1",
      direction: "INBOUND",
      body: "Hi",
      time: "8:17 PM"
    },
    {
      id: "m2",
      direction: "OUTBOUND",
      body: "Hello jasper",
      time: "8:18 PM"
    },
    {
      id: "m3",
      direction: "INBOUND",
      body: "I want pricing details",
      time: "8:24 PM"
    }
  ],
  conv_2: [
    {
      id: "m4",
      direction: "INBOUND",
      body: "Send brochure please",
      time: "Yesterday"
    }
  ]
};


export const dummyTemplates = [
  {
    id: "tpl_1",
    name: "Welcome Message",
    body: "Hi {{name}}, welcome to our service. Let us know how we can help you."
  },
  {
    id: "tpl_2",
    name: "Pricing Details",
    body: "Hi {{name}}, here are our pricing details. Please let me know if you want a call."
  },
  {
    id: "tpl_3",
    name: "Follow Up",
    body: "Hi {{name}}, just following up on our last conversation."
  }
];
