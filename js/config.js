/* Site settings. Edit this file; app.js reads it. */
window.DSA30_CONFIG = {
  /*
   * Where the waitlist form sends sign-ups.
   * Create a free form at https://formspree.io, then paste its endpoint here,
   * e.g. 'https://formspree.io/f/abcdwxyz'. See README.md, "Connect the waitlist".
   * While this is empty the form shows that sign-ups aren't open yet and sends nothing.
   */
  waitlistEndpoint: 'https://formspree.io/f/mpprlrya',

  /*
   * How many days are open to everyone. Days above this show "join the waitlist".
   * Set it to 30 to open the whole course. Every day still needs the day before
   * it passed (4 of 5 on its checkpoint) before it opens.
   */
  freeDays: 7,

  /*
   * Owner access. Opening the site once with ?owner=<your code> unlocks every day
   * in that browser; ?owner=off turns it back off. Only the SHA-256 hash of the
   * code is stored here, so the code itself isn't in the repository.
   * Leave it empty to turn owner access off. See README.md, "Owner access".
   */
  ownerKeyHash: 'b18a5e6b50af3073f63ac2c4ee837a7c9c6f06d7e91206980283509e3738311e'
};
