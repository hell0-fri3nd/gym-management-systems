const PERMISSION_DENIED = 'Only Staff and Admins can do this.';

export const DESK_MESSAGES = {
  visit_already_open: 'This person is already checked in. Check them out first.',
  visit_not_waiting: 'Someone else already settled this. The list is up to date now.',
  visit_not_checked_in: 'This person is not checked in anymore. The list is up to date now.',
  visit_already_ended: 'This visit already ended. The list is up to date now.',
  visit_not_found: 'This visit is not in the list of today anymore.',
  visit_of_another_member: 'This visit is another member’s.',
  person_not_confirmed: 'The name doesn’t match the email. Choose the member first.',
  member_not_found: 'This member no longer exists.',
  guest_already_linked: 'This guest is already saved as another member.',
  membership_ended: 'The membership has ended. Renew it, or record a day pass.',
  day_pass_needed: 'The day pass is not paid yet. Record the payment first.',
  day_pass_used: 'This day pass was already used today.',
  day_pass_invalid: 'This is not a day pass this person bought today.',
  email_is_a_members: 'This is a member’s email. Search their name instead.',
  contact_number_taken: 'This contact number is saved for someone else.',
  guest_already_exists: 'This email or contact number is already saved. Check both, then try again.',
  permission_denied: PERMISSION_DENIED,
};

export const SALE_MESSAGES = {
  package_not_found: 'This day pass no longer exists. Reload the page, then choose another.',
  package_not_on_sale: 'This day pass is no longer on sale. Reload the page, then choose another.',
  member_not_found: 'This member no longer exists.',
  guest_not_found: 'This guest is no longer saved.',
  rate_limited: 'Too many payments in a short time. Wait 5 minutes, then try again.',
  permission_denied: PERMISSION_DENIED,
};
