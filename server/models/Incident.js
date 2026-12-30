const mongoose = require('mongoose');

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
const CATEGORIES = [
  'Compute',
  'Database',
  'Networking',
  'Security',
  'Storage',
  'Kubernetes',
  'CI/CD',
  'API Gateway',
  'Monitoring',
  'Other',
];

const incidentSchema = new mongoose.Schema(
  {
    incidentKey: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [4000, 'Description cannot exceed 4000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: 'Invalid incident category',
      },
      default: 'Compute',
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: PRIORITIES,
        message: 'Priority must be LOW, MEDIUM, HIGH, or CRITICAL',
      },
      default: 'MEDIUM',
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: STATUSES,
        message: 'Status must be OPEN, IN_PROGRESS, or RESOLVED',
      },
      default: 'OPEN',
    },
    environment: {
      type: String,
      enum: ['Production', 'Staging', 'Development'],
      default: 'Production',
    },
    affectedService: {
      type: String,
      trim: true,
      maxlength: [120, 'Affected service cannot exceed 120 characters'],
      default: '',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Incident creator is required'],
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Resolution notes cannot exceed 3000 characters'],
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

incidentSchema.index({ status: 1, priority: 1, createdAt: -1 });
incidentSchema.index({ category: 1 });
incidentSchema.index({ createdBy: 1 });
incidentSchema.index({ assignedTo: 1 });
incidentSchema.index({ title: 'text', description: 'text', affectedService: 'text' });

incidentSchema.pre('validate', function assignKeyAndResolvedAt(next) {
  if (!this.incidentKey) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const timePart = Date.now().toString(36).slice(-4).toUpperCase();
    this.incidentKey = `INC-${timePart}${rand}`;
  }
  if (this.status === 'RESOLVED' && !this.resolvedAt) {
    this.resolvedAt = new Date();
  } else if (this.status !== 'RESOLVED' && this.resolvedAt) {
    this.resolvedAt = null;
  }
  next();
});

incidentSchema.statics.PRIORITIES = PRIORITIES;
incidentSchema.statics.STATUSES = STATUSES;
incidentSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model('Incident', incidentSchema);
