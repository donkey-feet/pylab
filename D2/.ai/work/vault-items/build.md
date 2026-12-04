# Build: Task 1, attempt 1
Changed: index.html: added #vault div. script.js: added renderVault, called it in loadProfile, cleared #vault in loadProfile, storage handler and signOut.
Issues: signOut is duplicated: the original at line 179 still lacks the #vault clearing; a second copy was appended at the end of script.js (now wins). script.js lost its trailing newline.
Status: DONE
