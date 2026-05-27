# USERS_AND_MESSAGES_SPEC.md

# Users and Internal Messaging

## User system

Prototype only. Use localStorage.

Seed users:

1. Chip
   - username: chip
   - displayName: Chip
   - role: Admin

2. Alex
   - username: alex
   - displayName: Alex
   - role: Admin

Do not hard-code real private passwords. For prototype, use simple demo login selection or local mock passwords clearly marked as demo only.

Admins can create:
- display name,
- username,
- role,
- active/inactive status.

## Messaging system

Build a simple internal messaging system.

Users can:
- send a message to another user,
- view inbox,
- view sent messages,
- reply to a thread,
- mark read/unread,
- link a message to an idea, budget, or schedule item.

Message fields:

- id
- threadId
- fromUserId
- toUserId
- body
- createdAt
- readAt
- linkedEntityType: idea / budget / schedule / none
- linkedEntityId
- status: sent / read / archived

Do not build email or external notifications yet.

Messaging should be accessible from:
- main Messages module,
- idea detail page,
- budget summary page,
- schedule item detail page.
