# Age and consent acknowledgement

**Implemented in:** BoobLab 0.2.0-alpha.3.2

## What the gate does

The application shows an entry gate before loading the 3D runtime. The user must separately acknowledge:

1. They are at least 18 years old.
2. They choose to enter an adult-oriented application whose built-in presentation starts in Standard Mode.
3. They will only use model files and add-ons they created or are authorized to use; any real-person likeness or scan must be used with the adult subject's informed permission.

The app does not load `main.js` until the form is accepted. The standard model, wardrobe and physics are otherwise unchanged.

## Storage

The acknowledgement is stored locally under `booblab.ageAcknowledgement.v1`.

- `localStorage` is used when available.
- `sessionStorage` is used as a fallback if persistent storage is blocked.
- The record contains only the acknowledgement flags, schema version, and acceptance timestamp. It does not collect a name, date of birth, ID document or other identity data.
- The Privacy dialog includes a Reset 18+ acknowledgement control, which clears both storage locations and reloads the gate.

## Important limitation

This is a user self-attestation only. It is not identity verification, document checking, biometric age estimation or a guarantee that the user is legally old enough. It can be reset or bypassed by clearing browser storage. A product distributed to the public must separately assess the age-assurance requirements that apply in each distribution jurisdiction.

## Asset permissions

The acknowledgement asks users to use only assets they created or are authorized to use. Any use of a real adult person's likeness, scan or body data requires informed permission from that person and compliance with the asset's license and applicable law.

## Presentation scope

Standard Mode remains the built-in presentation. This update adds no explicit anatomy assets or reveal mode. The gate is independent of model switching, wardrobe, themes and physics.
