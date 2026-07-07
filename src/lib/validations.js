// app/lib/validations.js
import z from "zod";

// Company Schema
export const companySchema = z.object({
  companyId: z
    .string()
    .min(6, "Minimum 6 characters required")
    .regex(/^[a-z0-9._]+$/, "Use lowercase letters numbers or underscore only"),
  name: z.string().min(2, "Company Name is required"),
  contactPhone: z.string().optional(),
  altContactPhone: z.string().optional(),
  email: z.email("Invalid email").optional(),
  address: z.string().optional(),
  gstNo: z.string().optional(),
  active: z.boolean().default(true),
  features: z.object({
    leads: z.object({ enabled: z.boolean() }),
    attendance: z.object({ enabled: z.boolean() }),
    collaboration: z.object({ enabled: z.boolean() }),
  }),
  billing: z.object({
    plan: z.string().min(1, "Plan is required"),
    perUserPrice: z.coerce.number().min(0, "Must be >= 0"),
    userLimit: z.coerce.number().min(1, "User limit required"),
    subscriptionRef: z.any().optional(),
  }),
  modules: z.array(z.string()).optional(),
  storageLimit: z.coerce.number({ invalid_type_error: "Storage limit required" })
    .min(1, "Storage must be at least 1"),

  storageUnit: z.enum(["mb", "gb"]),
  invoiceTerms: z.string().optional(),
  quotationTerms: z.string().optional(),
  voucherTerms: z.string().optional(),
});

export const attendanceConfigSchema = z.object({
  inactivityAlertMinutes: z.coerce.number({ invalid_type_error: "Must be a number" })
    .min(1, "Must be at least 1 minute"),

  notifyOnInactivity: z.boolean(),

  breakReasons: z.array(
    z.object({
      key: z.string().min(1, "Key is required"),
      label: z.string().min(1, "Label is required"),
      allowedMinutes: z.coerce.number({ invalid_type_error: "Must be a number" })
        .min(1, "Minutes required"),
      notifyManager: z.boolean(),
    }),
  ),
});

export const roleLabelsConfigSchema = z.object({
  company_admin: z.string().min(2, "Required"),
  sales_manager: z.string().min(2, "Required"),
  team_leader: z.string().min(2, "Required"),
  sales_executive: z.string().min(2, "Required"),
});

export const leadSchema = z.object({
  name: z.string().min(2, "Name is required."),

  email: z.union([z.email("Invalid email address"), z.literal("")]).optional(),

  phoneNo: z.string().optional(),

  dob: z.string().optional().or(z.date().optional()),

  gender: z.enum(["male", "female", "other", ""]).optional().transform(v => v === "" ? undefined : v),

  // amount: accept string or number and convert to number
  amount: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => {
      if (val === "" || val === null || val === undefined) return undefined;
      const num = Number(val);
      return Number.isNaN(num) ? undefined : num;
    }),

  description: z.string().optional(),

  service: z.string().optional(),
  project: z.string().optional(),
  property: z.string().optional(),

  address: z
    .object({
      address1: z.string().optional(),
      address2: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      pinCode: z.string().optional(),
      country: z.string().optional(),
    })
    .optional(),

  source: z
    .enum([
      "Website",
      "App",
      "Manual Upload",
      "Bulk Upload",
      "Meta Ads",
      "Whatsapp",
      "Justdial",
      "GMB",
      "Google Ads",
      "IndiaMart",
      "Tradeindia",
      "Sulekha",
      "Housing.com",
      "MagicBricks",
      "99Acre",
      "Referral",
      "IVR",
      "Leads API",
      "Other",
    ])
    .optional(),
  referralName: z.string().optional(),
  status: z.any().optional(),
  assignedTo: z.string().optional(),
  pipeline: z.enum(["Hot", "Warm", "Meeting Scheduled", "Cold"]).optional(),
  trip: z.object({
    destination: z.string().optional(),
    startDate: z.string().optional().or(z.date().optional()),
    endDate: z.string().optional().or(z.date().optional()),
    numAdults: z.union([z.number(), z.string()]).optional().transform(v => {
      if (v === "" || v === null || v === undefined) return 0;
      const num = Number(v);
      return Number.isNaN(num) ? 0 : num;
    }),
    numChildren: z.union([z.number(), z.string()]).optional().transform(v => {
      if (v === "" || v === null || v === undefined) return 0;
      const num = Number(v);
      return Number.isNaN(num) ? 0 : num;
    }),
    hotelCategory: z.enum(["Standard", "Premium", "Luxury"]).optional().default("Standard"),
    vehiclePreference: z.string().optional(),
    pickupLocation: z.string().optional(),
    dropLocation: z.string().optional(),
    specialRequests: z.string().optional(),
    budgetRange: z.string().optional(),
    travelerType: z.enum(["solo", "couple", "family", "group", ""]).optional().transform(v => v === "" ? undefined : v),
  }).optional(),
}).superRefine((data, ctx) => {
  if (data.source === "Referral") {
    if (!data.referralName || data.referralName.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["referralName"],
        message: "Referral Name is required when source is Referral",
      });
    }
  }
});

export const salesManagerSchema = z.object({
  active: z.boolean().default(true),
  uniqueId: z
    .string()
    .min(3, "Unique ID must be at least 3 characters long")
    .regex(/^[a-z0-9_]+$/, {
      message:
        "Unique ID can only contain lowercase letters, numbers and underscores",
    }),
  name: z.string().min(2, "Name is required."),
  email: z.string().email().optional(),
  phoneNo: z.string().optional(),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 6, {
      message: "Password must be at least 6 characters",
    }),

  permissions: z.array(z.string()).optional(),
});

export const createTeamLeaderSchema = z.object({
  uniqueId: z
    .string()
    .min(3, "Unique ID must be at least 3 characters")
    .regex(
      /^[a-z0-9_]+$/,
      "Only lowercase letters, numbers and symbol '_' are allowed",
    ),
  name: z.string().min(2, "Name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phoneNo: z.string().min(8, "Phone number is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  active: z.boolean(),
  permissions: z.array(z.string()).optional(),
});

export const updateTeamLeaderSchema = z.object({
  uniqueId: z
    .string()
    .min(3)
    .regex(
      /^[a-z0-9_]+$/,
      "Only lowercase letters, numbers and symbol '_' are allowed",
    ),
  name: z.string().min(2),
  email: z.string().email().optional().or(z.literal("")),
  phoneNo: z.string().min(8),
  password: z.string().optional(),
  active: z.boolean(),
  permissions: z.array(z.string()).optional(),
});

export const salesExecutiveSchema = z.object({
  active: z.boolean().default(true),
  uniqueId: z
    .string()
    .min(3, "Unique ID must be at least 3 characters long")
    .regex(/^[a-z0-9_]+$/, {
      message:
        "Unique ID can only contain lowercase letters, numbers and underscores",
    }),
  name: z.string().min(2, "Name is required."),
  email: z.string().email().optional(),
  phoneNo: z.string().optional(),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 6, {
      message: "Password must be at least 6 characters",
    }),

  permissions: z.array(z.string()).optional(),
});

export const adminSchema = z.object({
  active: z.boolean().default(true),
  uniqueId: z
    .string()
    .min(3, "Unique ID must be at least 3 characters long")
    .regex(/^[a-z0-9_]+$/, {
      message:
        "Unique ID can only contain lowercase letters, numbers and underscores",
    }),
  name: z.string().min(2, "Name is required."),
  email: z.string().email().optional(),
  phoneNo: z.string().optional(),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 6, {
      message: "Password must be at least 6 characters",
    }),
});

export const meetingSchema = z.object({
  status: z
    .enum(["Scheduled", "Not Started", "Completed", "Cancelled"])
    .default("Scheduled"),
  scheduledAt: z.string().min(1, "Scheduled date and time is required."),
  subject: z.string().min(2, "Subject is required."),
  clientMail: z.string().optional().or(z.literal("")),
  employeeMail: z.string().optional().or(z.literal("")),
  meetLink: z.string().optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  sendBy: z.enum(["gmail", "outlook", "custom", "none"]).optional(),
  sendMail: z.boolean().optional(),
  whatsappAutomation: z.boolean().optional(),
  host: z.string().optional().or(z.literal("")),
}).superRefine((data, ctx) => {
  if (data.sendMail) {
    if (!data.sendBy || data.sendBy === "none") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sendBy"],
        message: "Email Service is required when Send Mail is checked",
      });
    }
    if (!data.clientMail || data.clientMail.trim().length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["clientMail"],
        message: "Valid Client Email is required when Send Mail is checked",
      });
    }
    if (!data.employeeMail || data.employeeMail.trim().length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["employeeMail"],
        message: "Valid Employee Email is required when Send Mail is checked",
      });
    }
  }
});

export const taskSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  dueDate: z
    .string()
    .refine((val) => !val || new Date(val) >= new Date(), {
      message: "Due date cannot be in the past",
    }),
  status: z.enum(["Not Started", "In Progress", "Completed"]),
});

export const updateTaskSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(["Not Started", "In Progress", "Completed"]),
});

// Service Schema
export const serviceSchema = z.object({
  name: z.string().min(2, "Service Name is required."),
  description: z.string().optional(),
  active: z.boolean().default(true),
});

export const productSchema = z.object({
  company: z.string().optional(),
  name: z.string().min(1, "Product name is required"),
  amount: z.coerce.number().min(0, "Amount cannot be negative"),
  description: z.string().optional(), // ✅ optional
  active: z.boolean().optional(),
});

// groups
export const groupSchema = z.object({
  name: z.string().min(2, "Group name is required"),
  active: z.boolean().default(true),
});

// team schema
export const teamSchema = z.object({
  name: z.string().min(2, "Team name is required"),
  active: z.boolean().default(true),
});

// web lead form integrate schema

const fieldSchema = z.object({
  label: z.string().min(1, "Label is required"),
  placeholder: z.string().optional(),
  defaultValue: z.string().optional(),
  enabled: z.boolean(),
  required: z.boolean(),
  validation: z
    .object({
      regex: z.string().optional(),
      message: z.string().optional(),
    })
    .optional(),
});

const serviceOptionSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export const websiteFormSchema = z.object({
  formName: z.string().min(2, "Form name is required"),
  formDescription: z.string().optional(),

  /* ---------- FIELDS ---------- */
  name: fieldSchema,
  email: fieldSchema,
  phoneNo: fieldSchema,
  description: fieldSchema.optional(),

  service: z.object({
    label: z.string().default("Service"),
    enabled: z.boolean(),
    required: z.boolean(),
    options: z.array(z.object({
      label: z.string(),
      value: z.string()
    })).optional().default([]),
  }).optional(),

  project: z.object({
    label: z.string().default("Project"),
    enabled: z.boolean(),
    required: z.boolean(),
    options: z.array(z.object({
      label: z.string(),
      value: z.string()
    })).optional().default([]),
  }).optional(),


  dob: fieldSchema.optional(),
  gender: fieldSchema.optional(),
  amount: fieldSchema.optional(),
  address1: fieldSchema.optional(),
  address2: fieldSchema.optional(),
  city: fieldSchema.optional(),
  state: fieldSchema.optional(),
  pinCode: fieldSchema.optional(),
  country: fieldSchema.optional(),
  referralName: fieldSchema.optional(),

  destination: fieldSchema.optional(),
  startDate: fieldSchema.optional(),
  endDate: fieldSchema.optional(),
  numAdults: fieldSchema.optional(),
  numChildren: fieldSchema.optional(),
  hotelCategory: fieldSchema.optional(),
  vehiclePreference: fieldSchema.optional(),
  pickupLocation: fieldSchema.optional(),
  dropLocation: fieldSchema.optional(),
  specialRequests: fieldSchema.optional(),
  budgetRange: fieldSchema.optional(),
  travelerType: fieldSchema.optional(),

  /* ---------- DEFAULT VALUES ---------- */
  defaultValues: z.object({
    service: z.string().optional().or(z.literal("")),
    project: z.string().optional().or(z.literal("")),
    pipeline: z.string().min(1),
    status: z.string().optional().or(z.literal("")),
    assignedTo: z.string().optional().or(z.literal("")),
  }),

  /* ---------- META ---------- */
  successMessage: z.string().min(5).optional(),
  redirectUrl: z.string().url("Invalid redirect URL").optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

// for assets
export const assetSchema = z.object({
  name: z.string().min(2, "Asset name is required"),
  tags: z.array(z.string()).optional(),
  file: z
    .any()
    .refine((f) => f instanceof File, "File is required")
    .refine((f) => f?.size <= 20 * 1024 * 1024, "Max file size is 20 MB"),
});

export const whatsappAutomationSchema = z.object({
  name: z.string().min(2, "Automation name is required"),

  leadSources: z.array(z.string()).min(1, "Select at least one lead source"),

  template: z.object({
    name: z.string().min(1),
    language: z.string().min(1),
    components: z.array(z.any()).optional(),
  }),

  variableMappings: z
    .array(
      z.object({
        key: z.string(),
        source: z.string(),
        customValue: z.string().optional(),
      }),
    )
    .optional(),

  isActive: z.boolean().optional(),

  formOverrides: z
    .array(
      z.object({
        formId: z.string().min(1),
        source: z.string().optional(),
        isActive: z.boolean().default(true),
        template: z.object({
          name: z.string().min(1),
          language: z.string().min(1),
          components: z.array(z.any()).optional(),
        }),
        variableMappings: z.array(
          z.object({
            key: z.string(),
            source: z.string(),
            customValue: z.string().optional(),
          })
        ),
      })
    )
    .optional()
    .default([]),
});

/* ----------------- helpers ----------------- */
const dateField = z
  .string()
  .min(1, "Required")
  .refine((v) => !isNaN(Date.parse(v)), "Invalid date");

const addressSchema = z.object({
  street: z.string().min(1, "Street is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip: z.string().min(1, "Zip is required"),
});

const bankSchema = z.object({
  accountOwner: z.string().min(1, "Account owner required"),
  bankName: z.string().min(1, "Bank name required"),
  accountNumber: z.string().min(1, "Account number required"),
  bankIfsc: z.string().min(1, "IFSC required"),
  upiId: z.string().optional(),
});

/* ----------------- item ----------------- */
const invoiceItemSchema = z.object({
  itemType: z.enum(["PRODUCT", "SERVICE"]),
  itemId: z.string().min(1),
  name: z.string(),
  description: z.string().optional(),

  quantity: z.coerce.number().min(1, "Qty must be ≥ 1"),
  unitPrice: z.coerce.number().min(0),
  discount: z.coerce.number().min(0),
  tax: z.coerce.number().min(0),

  amount: z.coerce.number().optional(), // unit × qty
  totalAmount: z.coerce.number().optional(), // amount - discount + tax
  //   amount: z.number().min(0),        // unit × qty
  //   totalAmount: z.number().min(0),   // amount - discount + tax
});

/* ----------------- main ----------------- */
export const invoiceSchema = z.object({
  lead: z.string().optional(),
  subject: z.string().min(1, "Invoice subject required"),

  invoiceDate: dateField,
  dueDate: dateField.optional(),
  dealDate: dateField.optional(),

  status: z.enum(["DRAFT", "CREATED", "SENT", "PAID", "CANCELLED"]),

  clientCompany: z.string().min(1, "Client company required"),
  clientName: z.string().min(1, "Client name required"),
  clientPhoneNo: z.string().min(8, "Phone number invalid"),
  clientEmail: z.string().email("Invalid email"),

  billingAddress: addressSchema,
  shippingAddress: addressSchema.optional(),

  account: bankSchema,

  //   items: z
  //     .array(invoiceItemSchema)
  //     .min(1, "At least one item is required"),

  adjustment: z.coerce.number().optional(),

  termsAndConditions: z.string().optional(),
  description: z.string().optional(),
});

export const bankAccountSchema = z.object({
  bankName: z.string().min(1),
  ifscCode: z.string().min(1),
  accountOwner: z.string().min(1),
  accountNo: z.string().min(6),
  upiId: z.string().optional().or(z.literal("")),
  active: z.boolean().optional(),
});

export const visitSchema = z.object({
  project: z.string().optional(),
  property: z.string().optional(),
  dateTime: z
    .string()
    .refine((val) => !val || new Date(val) >= new Date(), {
      message: "Visit date cannot be in the past",
    }),
  description: z.string().optional(),
  status: z.enum(["Scheduled", "Completed", "Cancelled"]),
});

export const updateVisitSchema = z.object({
  project: z.string().optional(),
  property: z.string().optional(),
  dateTime: z.string().optional(),
  description: z.string().optional(),
  comments: z.string().optional(),
  status: z.enum(["Scheduled", "Completed", "Cancelled"]),
});

export const visitStatusUpdateSchema = z.object({
  status: z.enum(["Scheduled", "Completed", "Cancelled"]),
  comments: z.string().optional(),
});

// --------------- PROPERTY --------------------------
export const projectSchema = z.object({
  name: z.string().min(2, "Project name is required"),

  //   projectType: z.enum(["plot", "building", "farm"], {
  //     errorMap: () => ({ message: "Project type is required" }),
  //   }),

  developerName: z.string().optional(),
  budgetRange: z.string().optional(),

  location: z
    .object({
      address1: z.string().optional(),
      address2: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      pincode: z.string().optional(),
      coordinates: z.object({
        lat: z.number().optional(),
        lng: z.number().optional()
      }).optional()
    })
    .optional(),

  totalArea: z
    .object({
      value: z
        .union([z.string(), z.number()])
        .refine((v) => !v || Number(v) > 0, "Area must be greater than 0")
        .optional(),
      unit: z.enum(["gaj", "sqft", "sqyd", "acre"]).optional(),
    })
    .optional(),

  category: z.enum(["Residential", "Commercial", "Industrial", "Land"]).default("Residential"),
  status: z.enum([
    "pre_launch",
    "active",
    "under_construction",
    "ready_to_move",
    "sold_out",
    "on_hold",
    "blocked",
  ]).optional(),
  description: z.string().optional(),
  active: z.boolean().default(true),
  reraId: z.string().optional(),
  possessionDate: z.string().optional(),
  amenities: z.union([z.string(), z.array(z.string())]).optional().default([]),
  images: z.union([z.string(), z.array(z.string())]).optional().default([]),
  videos: z.union([z.string(), z.array(z.string())]).optional().default([]),
  brochureUrl: z.string().optional(),
  paymentPlan: z.string().optional(),
});

export const propertySchema = z
  .object({
    projectId: z.string().nullable().optional(),
    name: z.string().min(1, "Name Required"),

    description: z.string().optional(),

    propertyType: z.enum(
      ["plot", "flat", "floor", "room", "farmhouse", "villa", "duplex", "shop", "house", "green_land", "office", "warehouse", "coworking_space", "studio_apartment", "penthouse"],
      {
        errorMap: () => ({ message: "Property type is required" }),
      },
    ),

    listingType: z.enum(["Sell", "Rent"]).default("Sell"),

    area: z
      .object({
        value: z
          .union([z.string(), z.number()])
          .refine((v) => !v || Number(v) > 0, "Area must be greater than 0")
          .optional(),

        unit: z.enum(["gaj", "sqft", "sqyd", "acre", "bigha"]).optional(),
      })
      .optional(),

    length: z
      .object({
        value: z
          .union([z.string(), z.number()])
          .refine((v) => !v || Number(v) > 0, "Length must be greater than 0")
          .optional(),

        unit: z.enum(["feet", "yards", "meters"]).optional(),
      })
      .optional(),

    breadth: z
      .object({
        value: z
          .union([z.string(), z.number()])
          .refine((v) => !v || Number(v) > 0, "Breadth must be greater than 0")
          .optional(),

        unit: z.enum(["feet", "yards", "meters"]).optional(),
      })
      .optional(),

    height: z
      .object({
        value: z
          .union([z.string(), z.number()])
          .refine((v) => !v || Number(v) > 0, "Height must be greater than 0")
          .optional(),

        unit: z.enum(["feet", "yards", "meters"]).optional(),
      })
      .optional(),

    category: z.enum(["Residential", "Commercial", "Industrial", "Land"]).default("Residential"),
    status: z.enum([
      "available",
      "on_hold",
      "token_received",
      "booked",
      "sold",
      "blocked",
      "Ready to Move",
      "rented",
      "notice_period",
    ]),

    price: z.union([z.string(), z.number()]).optional(),
    securityDeposit: z.union([z.string(), z.number()]).optional(),
    maintenanceCharges: z
      .object({
        value: z.union([z.string(), z.number()]).optional(),
        billingCycle: z.enum(["included", "monthly", "quarterly", "yearly"]).optional(),
      })
      .optional(),

    token: z.union([z.string(), z.number()]).optional(),

    internalNotes: z.string().optional(),

    ownerName: z.string().optional(),
    ownerNumber: z.string().optional(),
    facing: z.string().optional(),
    direction: z.string().optional(),
    bedrooms: z
      .union([z.string(), z.number()])
      .optional()
      .transform((val) => {
        if (val === "" || val === null || val === undefined) return undefined;
        const num = Number(val);
        return Number.isNaN(num) ? undefined : num;
      }),

    bathrooms: z
      .union([z.string(), z.number()])
      .optional()
      .transform((val) => {
        if (val === "" || val === null || val === undefined) return undefined;
        const num = Number(val);
        return Number.isNaN(num) ? undefined : num;
      }),

    furnishingStatus: z.enum(["Unfurnished", "Semi-Furnished", "Fully Furnished"]).optional(),
    allowedTenants: z.enum(["Family", "Bachelors", "Company Lease", "Any"]).optional(),
    preferredGender: z
      .enum(["male", "female", "other", "any", ""])
      .optional()
      .transform((v) => (v === "" ? undefined : v)),

    lockInPeriodMonths: z.union([z.string(), z.number()]).optional(),
    noticePeriodMonths: z.union([z.string(), z.number()]).optional(),
    policies: z.union([z.string(), z.array(z.string())]).optional(),
    availabilityDate: z.string().optional(),
    basic: z.string().optional(),
    builtUp: z.boolean().optional().default(false),
    inventoryDate: z.string().optional(),

    amenities: z.union([z.string(), z.array(z.string())]).optional().default([]),
    images: z.union([z.string(), z.array(z.string())]).optional().default([]),
    videos: z.union([z.string(), z.array(z.string())]).optional().default([]),
    brochureUrl: z.string().optional(),
    paymentPlan: z.string().optional(),

    location: z
      .object({
        address1: z.string().optional(),
        address2: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        pincode: z.string().optional(),
        coordinates: z.object({
          lat: z.number().optional(),
          lng: z.number().optional()
        }).optional()
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    // Length unit required if length value present
    if (data.length?.value && !data.length?.unit) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["length", "unit"],
        message: "Length unit is required",
      });
    }

    // Breadth unit required if breadth value present
    if (data.breadth?.value && !data.breadth?.unit) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["breadth", "unit"],
        message: "Breadth unit is required",
      });
    }
  });

export const sectionSchema = z.object({
  name: z.string().min(1, "Section name is required"),
  description: z.string().min(1, "Description is required"),
  image: z.string().optional()
});

export const itinerarySchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  noOfDays: z.coerce.number().min(1, "Minimum 1 day required"),
  sections: z.array(sectionSchema).min(1, "At least one section required"),
  keyLocations: z.string().min(3, "key Locations are required"),
  termsAndConditions: z.string().optional()
});

export const staySchema = z.object({
  name: z.string().min(1, "Stay name is required"),
  description: z.string().min(1, "Description is required"),
  pricePerNight: z.coerce.number().min(0, "Must be >= 0").default(0),
  noOfNights: z.coerce.number().min(0, "Must be >= 0").default(0),
  image: z.string().optional()
});

export const transportSchema = z.object({
  type: z.string().min(1, "Type is required (e.g. Flight, Train)"),
  details: z.string().min(1, "Details are required"),
  price: z.coerce.number().min(0, "Price must be >= 0").default(0),
  image: z.string().optional()
});

export const itineraryV2Schema = z.object({
  lead: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  noOfDays: z.coerce.number().min(1, "Minimum 1 day required"),
  sections: z.array(sectionSchema).min(1, "At least one section required"),
  keyLocations: z.string().min(3, "Key Locations are required"),
  shortDescription: z.string().min(10, "Brief overview is required"),
  keyInclusions: z.array(z.string().min(1, "Inclusion text required")).optional(),
  keyExclusions: z.array(z.string().min(1, "Exclusion text required")).optional(),
  activitiesCost: z.coerce.number().min(1, "Activities cost is required"),
  totalPrice: z.coerce.number().min(0, "Price must be >= 0"),
  pricePerAdult: z.coerce.number().min(0, "Price must be >= 0"),
  adults: z.coerce.number().min(1, "At least 1 adult required").optional(),
  rooms: z.coerce.number().min(1, "At least 1 room required").optional(),
  heroImage: z.string().optional(),
  customerName: z.string().optional(),
  customerCompany: z.string().optional(),
  startDate: z.string().optional().or(z.literal("")),
  stays: z.array(staySchema).optional(),
  transports: z.array(transportSchema).optional(),
  termsAndConditions: z.array(z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required")
  })).optional(),
  templateKey: z.string().optional()
});

/* ----------------- Quotation ----------------- */
export const quotationItemSchema = z.object({
  itemId: z.string().optional(),
  name: z.string(),
  description: z.string().optional(),

  quantity: z.coerce.number().min(1, "Qty must be ≥ 1"),
  unitPrice: z.coerce.number().min(0),
  discount: z.coerce.number().min(0),
  tax: z.coerce.number().min(0),

  amount: z.coerce.number().optional(),
  totalAmount: z.coerce.number().optional(),
});

export const quotationSchema = z.object({
  itinerary: z.string().optional(),
  lead: z.string().optional(),
  subject: z.string().min(1, "Subject required"),
  quotationNumber: z.string().min(1, "Quotation number required"),

  quotationDate: dateField,
  validUntil: dateField.optional(),

  status: z.enum(["DRAFT", "CREATED", "SENT", "ACCEPTED", "CANCELLED"]),

  clientCompany: z.string().optional(),
  clientName: z.string().min(1, "Client name required"),
  clientPhoneNo: z.string().min(8, "Phone number invalid"),
  clientEmail: z.string().email("Invalid email"),

  billingAddress: addressSchema,

  items: z.array(quotationItemSchema).min(1, "At least one item is required"),

  subTotal: z.coerce.number().optional(),
  discountTotal: z.coerce.number().optional(),
  taxTotal: z.coerce.number().optional(),
  adjustment: z.coerce.number().optional(),
  grandTotal: z.coerce.number().optional(),

  termsAndConditions: z.string().optional(),
});

export const eventAutomationSchema = z.object({
  name: z.string().min(2, "Automation name is required"),
  eventType: z.string().min(1, "Select an event type"),
  template: z.object({
    name: z.string().min(1),
    language: z.string().min(1),
    components: z.array(z.any()).optional(),
  }),
  variableMappings: z
    .array(
      z.object({
        key: z.string(),
        source: z.string(),
        customValue: z.string().optional(),
      }),
    )
    .optional(),
  isActive: z.boolean().optional(),
});

export const statusAutomationSchema = z.object({
  name: z.string().min(2, "Automation name is required"),
  eventType: z.literal("LEAD_STATUS_CHANGED"),
  targetStatus: z.string().min(1, "Select a target status"),
  template: z.object({
    name: z.string().min(1),
    language: z.string().min(1),
    components: z.array(z.any()).optional(),
  }),
  variableMappings: z
    .array(
      z.object({
        key: z.string(),
        source: z.string(),
        customValue: z.string().optional(),
      }),
    )
    .optional(),
  isActive: z.boolean().optional(),
});

/* ----------------- Voucher ----------------- */
export const voucherItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(1, "Qty must be ≥ 1"),
  price: z.coerce.number().min(0),
  discount: z.coerce.number().min(0),
  tax: z.coerce.number().min(0),
  amount: z.coerce.number().optional(),
  itemType: z.enum(["TRAVEL", "ACCOMMODATION"]).default("TRAVEL"),
});

export const guestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z.coerce.number().min(0).optional().or(z.literal("")),
  gender: z.enum(["Male", "Female", "Other"]).default("Male"),
  type: z.enum(["Adult", "Child"]).default("Adult"),
});

export const voucherSchema = z.object({
  lead: z.string().optional(),
  voucherType: z.enum(["TRAVEL", "HOTEL"]),
  voucherNo: z.string().min(1, "Voucher number is required"),
  voucherDate: dateField,

  clientName: z.string().min(1, "Client name required"),
  clientPhone: z.string().optional(),
  clientEmail: z.union([z.email("Invalid email"), z.literal("")]).optional(),
  clientAddress: z.string().optional(),

  // Travel specific
  travelStartDate: z.string().optional().or(z.literal("")),
  travelEndDate: z.string().optional().or(z.literal("")),
  travelTotalKms: z.coerce.number().optional(),

  // Hotel specific
  checkIn: z.string().optional().or(z.literal("")),
  checkOut: z.string().optional().or(z.literal("")),
  noOfRooms: z.coerce.number().optional(),

  hotelDetails: z.object({
    name: z.string().optional(),
    address: z.string().optional(),
    contact: z.string().optional(),
    gstNo: z.string().optional(),
  }).optional(),

  guestList: z.array(guestSchema).optional(),
  inclusions: z.array(z.string()).optional(),

  items: z.array(voucherItemSchema).min(1, "At least one item is required"),

  financials: z.object({
    subTotal: z.coerce.number().default(0),
    discountTotal: z.coerce.number().default(0),
    taxTotal: z.coerce.number().default(0),
    totalAmount: z.coerce.number().default(0),
    advancePaid: z.coerce.number().default(0),
    balanceAmount: z.coerce.number().default(0),
  }),

  termsAndConditions: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.voucherType === "TRAVEL") {
    if (!data.travelStartDate) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["travelStartDate"], message: "Travel Start Date is required" });
    if (!data.travelEndDate) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["travelEndDate"], message: "Travel End Date is required" });
    if (!data.travelTotalKms || data.travelTotalKms <= 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["travelTotalKms"], message: "Total Kms is required" });
  } else if (data.voucherType === "HOTEL") {
    if (!data.checkIn) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["checkIn"], message: "Check-In Date is required" });
    if (!data.checkOut) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["checkOut"], message: "Check-Out Date is required" });
  }
});

export const staffSchema = z.object({
  uniqueId: z
    .string()
    .min(3, "Unique ID must be at least 3 characters")
    .regex(/^[a-z0-9._]+$/, "Use lowercase letters, numbers, dot, or underscore only"),
  name: z.string().min(2, "Name is required"),
  email: z.union([z.email("Invalid email address"), z.literal("")]).optional(),
  phoneNo: z.string().min(10, "Phone number must be at least 10 digits"),
  password: z.string().optional(),
  designation: z.string().optional(),
  city: z.string().optional().nullable(),
  active: z.boolean().default(true),
  permissions: z.array(z.string()).default([]),
});
