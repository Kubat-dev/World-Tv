/** Must be imported first. The security headers forbid building code from text, which the validator would otherwise try. */
import { z } from "zod";

z.config({ jitless: true });
