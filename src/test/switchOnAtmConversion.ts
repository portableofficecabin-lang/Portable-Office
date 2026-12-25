/**
 * SIDE EFFECT ON IMPORT: makes THIS test process an isolated Merchant test environment with the Portable ATM
 * Cabin switched on (src/lib/commerce/conversionActivation.ts), with fixture values only.
 *
 * Import it FIRST in a test file, before anything that loads the catalogue: the catalogue decides once, when
 * it loads. `node --test` runs each test file in its own process, so no other file is affected.
 * BUILD_ACTIVATION_VARIABLE stands in for the value next.config.ts writes into a Next build; on its own it
 * switches nothing on (the server-side check needs every other variable here too).
 */
import { BUILD_ACTIVATION_VARIABLE } from "@/lib/commerce/conversionActivation";
import { isActivationRelated, isolatedTestEnv } from "./conversionFixtures";

for (const name of Object.keys(process.env)) if (isActivationRelated(name)) delete process.env[name];
Object.assign(process.env, isolatedTestEnv(), { [BUILD_ACTIVATION_VARIABLE]: "POC-ATM-0808" });
