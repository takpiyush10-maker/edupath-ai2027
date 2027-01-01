// Data-layer selector. With AMPLIFY_BACKEND_URL set, every call goes to
// the deployed backend's Data API; without it, the in-memory dev store
// serves local runs and unit tests.

import * as devStore from "@/lib/data/store";
import * as backendStore from "@/lib/data/backend";
import { backendEnabled } from "@/lib/backend";

const impl = backendEnabled() ? backendStore : devStore;

export const listTemplates = impl.listTemplates;
export const getTemplate = impl.getTemplate;
export const getProfile = impl.getProfile;
export const saveProfile = impl.saveProfile;
export const listSkills = impl.listSkills;
export const replaceSkills = impl.replaceSkills;
export const setAssessedLevels = impl.setAssessedLevels;
export const listRoadmaps = impl.listRoadmaps;
export const saveRoadmap = impl.saveRoadmap;
export const updateStepStatus = impl.updateStepStatus;
export type {
  StoredProfile,
  StoredRoadmap,
  StoredSkill,
  StoredUser,
} from "@/lib/data/store";
