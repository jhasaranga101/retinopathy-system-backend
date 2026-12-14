# retinopathy-system
AI integrated system for diabetic retinopathy

## Patient accounts

Patient registration (`POST /api/auth/register`) requires a full name, date of birth,
address, sex, NIC, email, password, and mobile number. NIC values are normalized to
uppercase and protected by a unique sparse database index, so a NIC can only be
registered once. Sri Lankan NIC formats (9 digits plus V/X or 12 digits) are accepted.
Each patient also receives a unique sequential code in the `PAT-000001` format.
Existing patients receive a code the first time an administrator or their assigned
doctor loads the patient list.

New patient accounts are created as `PENDING` and inactive. They cannot sign in or
use authenticated routes until an administrator checks the submitted NIC and verifies
the account with `PATCH /api/admin/patients/:patientId/verify`. The admin patient list
includes submitted NIC and date of birth for review.

Verified patients can update their profile with `PUT /api/auth/profile` and upload a
JPG, PNG, or WEBP profile picture as multipart field `image` to
`POST /api/auth/profile-picture`. Profile pictures use the existing Cloudinary
configuration (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET`). Patients cannot change their email or NIC through profile
editing.
