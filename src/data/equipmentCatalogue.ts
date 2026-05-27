import type { EquipmentItem } from "../types";

export const defaultEquipmentCatalogue: EquipmentItem[] = [
  {
    id: "eq-gh5-body",
    name: "GH5-level camera body",
    category: "Camera",
    purchaseCost: 900,
    hireCost: 120,
    status: "owned_by_planuf"
  },
  {
    id: "eq-radio-mic-kit",
    name: "Radio/lavalier mic kit",
    category: "Audio",
    purchaseCost: 500,
    hireCost: 90,
    status: "hire_required"
  },
  {
    id: "eq-lighting-kit",
    name: "Controlled lighting kit",
    category: "Lighting",
    purchaseCost: 700,
    hireCost: 110,
    status: "hire_required"
  },
  {
    id: "eq-backup-drives",
    name: "Backup drives",
    category: "Storage",
    purchaseCost: 250,
    hireCost: 0,
    status: "owned_by_planuf"
  }
];
