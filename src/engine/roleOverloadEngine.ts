import type { AnswerMap } from "../types";

export interface RoleWarning {
  id: string;
  message: string;
  recommendation: string;
}

export function runRoleOverloadChecks(answers: AnswerMap): RoleWarning[] {
  const warnings: RoleWarning[] = [];
  const assignments = answers.roleAssignments;
  if (typeof assignments !== "object" || assignments === null || Array.isArray(assignments)) {
    if (
      answers.cameraSetup &&
      answers.audioSetup &&
      answers.lightingSetup &&
      String(answers.cameraSetup) !== "No camera / audio-only"
    ) {
      warnings.push({
        id: "E001-preview",
        message: "role overload if one person assigned camera/audio/lighting",
        recommendation: "Assign separate owners or confirm the simplified setup is acceptable."
      });
    }
    return warnings;
  }

  const byPerson = new Map<string, string[]>();
  Object.entries(assignments as Record<string, string>).forEach(([role, person]) => {
    if (!person) return;
    const list = byPerson.get(person) ?? [];
    list.push(role);
    byPerson.set(person, list);
  });

  for (const [person, roles] of byPerson) {
    const roleText = roles.join(", ");
    if (roles.includes("camera") && roles.includes("sound")) {
      warnings.push({
        id: "E001",
        message: `${person} is assigned camera and sound at the same time.`,
        recommendation: "Add a sound recordist or simplify audio capture."
      });
    }
    if (roles.includes("camera") && roles.includes("lighting")) {
      warnings.push({
        id: "E002",
        message: `${person} is assigned camera and live lighting duties.`,
        recommendation: "Pre-light the scene or add a lighting operator."
      });
    }
    if (roles.includes("visionMixing") && roles.includes("audioMonitoring")) {
      warnings.push({
        id: "E003",
        message: `${person} is assigned vision mixing and audio monitoring.`,
        recommendation: "Add an audio operator or record ISO feeds."
      });
    }
    if (roles.length >= 4) {
      warnings.push({
        id: "E004",
        message: `${person} has a crowded assignment list: ${roleText}.`,
        recommendation: "Split producing, directing, logistics and technical roles."
      });
    }
  }

  return warnings;
}
