import { getDaysLeft, formatDuration } from './helpers';
const formatDate = value => {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
};

export const buildWelcomeText = (c, owner, note='') => {
  const biz = owner.businessType;
  const details = [];
  if (biz==='gym'&&c.weight)          details.push(`• *Weight:* ${c.weight} kg`);
  if (biz==='coaching'&&c.courseName) details.push(`• *Course:* ${c.courseName}`);
  if (biz==='club'&&c.sportName)      details.push(`• *Sport:* ${c.sportName}`);
  if (biz==='hostel') {
    if (c.roomNo)            details.push(`• *Room:* ${c.roomNo}`);
    if (c.advanceAmount)     details.push(`• *Advance:* INR ${c.advanceAmount}`);
    if (c.maintenanceAmount) details.push(`• *Maintenance:* INR ${c.maintenanceAmount}`);
    if (c.parkingCharges)    details.push(`• *Parking:* INR ${c.parkingCharges}`);
    if (c.waterBill)         details.push(`• *Water bill:* INR ${c.waterBill}`);
  }
  if (c.customData) {
    Object.entries(c.customData).forEach(([label, value]) => {
      if (value) details.push(`• *${label}:* ${value}`);
    });
  }

  const footer = biz==='gym' ? 'Stay consistent. We’re here to support your fitness journey.'
    : biz==='hostel' ? 'We hope you feel right at home.'
    : biz==='coaching' ? 'Wishing you every success in your learning journey.'
    : biz==='club' ? 'We look forward to seeing you on the court.'
    : 'We’re here to make your experience a great one.';
  const lines = [
    `*${owner.businessName}*`,
    '━━━━━━━━━━━━━━━━━━━━',
    '*MEMBERSHIP CONFIRMED*',
    '',
    `Hi *${c.name}*,`,
    `Welcome to *${owner.businessName}*! We’re delighted to have you with us.`,
    '',
    '*YOUR MEMBERSHIP DETAILS*',
    `• *Member:* ${c.name}`,
    `• *Mobile:* ${c.mobile}`,
    `• *Plan:* ${formatDuration(c.durationValue, c.durationType)}`,
    `• *Membership fee:* INR ${c.amount}`,
    `• *Starts:* ${formatDate(c.startDate)}`,
    `• *Valid until:* ${formatDate(c.expiryDate)}`,
    ...details,
    '',
    footer,
    ...(note.trim() ? ['', `*A note from ${owner.businessName}:*`, note.trim()] : []),
    '',
    'Questions? Just reply to this message and we’ll be happy to help.',
    `Thank you for choosing ${owner.businessName}.`
  ];
  return lines.join('\n');
};

export const buildMsg = (c, owner, type, note='') => {
  const biz = owner.businessType;
  const days = getDaysLeft(c.expiryDate);
  const extra = [];
  if (biz==='gym'&&c.weight)           extra.push(`• *Weight:* ${c.weight} kg`);
  if (biz==='coaching'&&c.courseName)  extra.push(`• *Course:* ${c.courseName}`);
  if (biz==='club'&&c.sportName)       extra.push(`• *Sport:* ${c.sportName}`);
  if (biz==='hostel') {
    if (c.roomNo)            extra.push(`• *Room/Flat:* ${c.roomNo}`);
    if (c.advanceAmount)     extra.push(`• *Advance:* INR ${c.advanceAmount}`);
    if (c.maintenanceAmount) extra.push(`• *Maintenance:* INR ${c.maintenanceAmount}`);
    if (c.parkingCharges)    extra.push(`• *Parking:* INR ${c.parkingCharges}`);
    if (c.waterBill)         extra.push(`• *Water bill:* INR ${c.waterBill}`);
  }
  if (c.customData) Object.entries(c.customData).forEach(([l,v])=>{ if(v) extra.push(`• *${l}:* ${v}`); });
  const noteLines = note.trim() ? ['',`*Note from ${owner.businessName}:*`,note.trim()] : [];
  if (type==='welcome') return encodeURIComponent(buildWelcomeText(c, owner, note));
  const expiryDate = formatDate(c.expiryDate);
  const header = days < 0 ? 'MEMBERSHIP EXPIRED'
    : days === 0 ? 'MEMBERSHIP EXPIRES TODAY'
    : days === 1 ? 'MEMBERSHIP EXPIRES TOMORROW'
    : days <= 3 ? 'MEMBERSHIP EXPIRING SOON'
    : 'MEMBERSHIP RENEWAL REMINDER';
  const expiryMessage = days < 0
    ? `Your membership expired on *${expiryDate}* (${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} ago).`
    : days === 0
      ? `Your membership expires *today, ${expiryDate}*.`
      : days === 1
        ? `Your membership expires *tomorrow, ${expiryDate}*.`
        : `Your membership expires in *${days} days*, on *${expiryDate}*.`;
  const followUp = days < 0
    ? 'We would be happy to welcome you back. Contact us to renew.'
    : days <= 3
      ? 'Keep your momentum going. Renew soon to avoid a break.'
      : 'Renew before your expiry date to keep your membership active.';
  const amount = Number(c.amount);
  const formattedAmount = Number.isFinite(amount)
    ? amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
    : c.amount;
  return encodeURIComponent([
    `*${owner.businessName}*`,
    '━━━━━━━━━━━━━━━━━━━',
    `*${header}*`,
    '',
    `Hi *${c.name}*,`,
    expiryMessage,
    '',
    '*MEMBERSHIP DETAILS*',
    `• *Name:* ${c.name}`,
    `• *Mobile:* ${c.mobile}`,
    ...extra,
    `• *Expiry date:* ${expiryDate}`,
    `• *Renewal amount:* INR ${formattedAmount}`,
    '',
    followUp,
    ...noteLines,
    '',
    'Reply to this message to renew or ask a question.',
    `Thank you for being part of *${owner.businessName}*.`
  ].join('\n'));
};