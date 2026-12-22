/** What only a defect or a damaged record can cause. It is thrown and nobody catches it but the door. A refusal is returned. */
export const fault = (what: string) => Object.assign(new Error(what), { name: 'Fault' });
