// server.ts
import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import Stripe from "stripe";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var stripeSecretKey = (process.env.STRIPE_SECRET_KEY || "").trim();
var stripe = stripeSecretKey ? new Stripe(stripeSecretKey, { apiVersion: "2025-02-28.acacia" }) : null;
var SESSION_SECRET = (process.env.SESSION_SECRET || "").trim() || crypto.randomBytes(32).toString("hex");
var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function parseUtcDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}
function getUtcTodayStr() {
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function sanitizeRedirectUrl(rawUrl, fallbackUrl, allowedOrigins, primaryOrigin) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return fallbackUrl;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return `${primaryOrigin}${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol === "http:" || parsed.protocol === "https:") && allowedOrigins.has(parsed.origin)) {
      return parsed.toString();
    }
  } catch {
    return fallbackUrl;
  }
  return fallbackUrl;
}
var DATA_FILE = path.resolve(__dirname, "database.json");
var defaultDb = {
  settings: {
    id: "00000000-0000-0000-0000-000000000001",
    hotel_name: "NHA-Luxe Hotel & Resorts",
    tagline: "Timeless Elegance & Unrivaled Luxury",
    email: "concierge@luxehotel.com",
    phone: "+1 (800) 555-LUXE",
    address: "100 Grand Avenue, Beverly Hills, CA 90210",
    check_in_time: "15:00:00",
    check_out_time: "11:00:00",
    cancellation_policy: "Check-in \u1019\u1010\u102D\u102F\u1004\u103A\u1019\u102E \u1044\u1048 \u1014\u102C\u101B\u102E\u1021\u101C\u102D\u102F\u1021\u1011\u102D \u1021\u1001\u1019\u1032\u1037 \u1015\u101A\u103A\u1016\u103B\u1000\u103A\u1014\u102D\u102F\u1004\u103A\u1015\u102B\u101E\u100A\u103A\u104B \u1011\u102D\u102F\u1037\u1014\u1031\u102C\u1000\u103A\u1015\u102D\u102F\u1004\u103A\u1038 \u1015\u101A\u103A\u1016\u103B\u1000\u103A\u1015\u102B\u1000 \u1015\u1011\u1019\u100A \u1021\u1001\u1014\u103A\u1038\u1001 \u1000\u103B\u101E\u1004\u1037\u103A\u1019\u100A\u103A\u1016\u103C\u1005\u103A\u1015\u102B\u101E\u100A\u103A\u104B",
    currency: "USD",
    currency_symbol: "$"
  },
  room_types: [
    { id: "11111111-1111-1111-1111-111111111101", name: "Deluxe \u1021\u1006\u1004\u1037\u103A\u1019\u103C\u1004\u1037\u103A\u1021\u1001\u1014\u103A\u1038", slug: "deluxe-room", description: "\u1019\u103C\u102D\u102F\u1037\u1015\u103C \u101E\u102D\u102F\u1037\u1019\u101F\u102F\u1010\u103A \u1025\u101A\u103B\u102C\u1009\u103A\u101B\u103E\u102F\u1001\u1004\u103A\u1038\u1019\u103B\u102C\u1038\u1015\u102B\u101D\u1004\u103A\u101E\u1031\u102C \u1000\u103B\u101A\u103A\u101D\u1014\u103A\u1038\u101E\u1015\u103A\u101B\u1015\u103A\u101E\u100A\u1037\u103A \u1021\u1006\u1004\u1037\u103A\u1019\u103C\u1004\u1037\u103A\u1021\u1001\u1014\u103A\u1038\u1019\u103B\u102C\u1038\u104B" },
    { id: "11111111-1111-1111-1111-111111111102", name: "Executive \u1021\u1019\u103E\u102F\u1006\u1031\u102C\u1004\u103A Suite", slug: "executive-suite", description: "\u101E\u102E\u1038\u101E\u1014\u1037\u103A\u1027\u100A\u1037\u103A\u1001\u1014\u103A\u1038\u1014\u103E\u1004\u1037\u103A Executive Lounge \u101D\u1004\u103A\u1001\u103D\u1004\u1037\u103A\u1015\u102B\u101D\u1004\u103A\u101E\u1031\u102C \u1007\u102D\u1019\u103A\u1001\u1036 Suite \u1021\u1001\u1014\u103A\u1038\u1019\u103B\u102C\u1038\u104B" },
    { id: "11111111-1111-1111-1111-111111111103", name: "Penthouse \u1021\u1015\u1031\u102B\u103A\u1006\u102F\u1036\u1038\u1011\u1015\u103A \u1007\u102D\u1019\u103A\u1001\u1036\u1021\u1001\u1014\u103A\u1038", slug: "penthouse", description: "\u1021\u1015\u1031\u102B\u103A\u1006\u102F\u1036\u1038\u1011\u1015\u103A\u1010\u103D\u1004\u103A \u1019\u103C\u1004\u103A\u1000\u103D\u1004\u103A\u1038\u1000\u103B\u101A\u103A \u1015\u1004\u103A\u101C\u101A\u103A\u101B\u103E\u102F\u1001\u1004\u103A\u1038\u1014\u103E\u1004\u1037\u103A \u101E\u102E\u1038\u101E\u1014\u1037\u103A\u101D\u101B\u1014\u103A\u1010\u102C\u1015\u102B\u101D\u1004\u103A\u101E\u1031\u102C \u1021\u1011\u1030\u1038\u1007\u102D\u1019\u103A\u1001\u1036\u1021\u1001\u1014\u103A\u1038\u104B" },
    { id: "11111111-1111-1111-1111-111111111104", name: "Presidential \u101E\u1019\u1039\u1019\u1010\u1021\u1006\u1004\u1037\u103A Villa", slug: "presidential-villa", description: "\u1000\u102D\u102F\u101A\u103A\u1015\u102D\u102F\u1004\u103A Butler \u101D\u1014\u103A\u1006\u1031\u102C\u1004\u103A\u1019\u103E\u102F\u104A Infinity \u101B\u1031\u1000\u1030\u1038\u1000\u1014\u103A\u1014\u103E\u1004\u1037\u103A \u1021\u102D\u1015\u103A\u1001\u1014\u103A\u1038\u1019\u103B\u102C\u1038\u1005\u103D\u102C\u1015\u102B\u101D\u1004\u103A\u101E\u1031\u102C \u101E\u102E\u1038\u101E\u1014\u1037\u103A Villa\u104B" }
  ],
  rooms: [
    {
      id: "22222222-2222-2222-2222-222222222001",
      room_number: "101",
      name: "Royal Deluxe Ocean View \u2014 \u1015\u1004\u103A\u101C\u101A\u103A\u101B\u103E\u102F\u1001\u1004\u103A\u1038 \u1021\u1006\u1004\u1037\u103A\u1019\u103C\u1004\u1037\u103A\u1021\u1001\u1014\u103A\u1038",
      room_type_id: "11111111-1111-1111-1111-111111111101",
      description: "\u1000\u103C\u1019\u103A\u1038\u1015\u103C\u1004\u103A\u1019\u103E \u1019\u103B\u1000\u103A\u1014\u103E\u102C\u1000\u103C\u1000\u103A\u1021\u1011\u102D \u1019\u103E\u1014\u103A\u1015\u103C\u1010\u1004\u103A\u1038\u1015\u1031\u102B\u1000\u103A\u1000\u103C\u102E\u1038\u1019\u103B\u102C\u1038\u1019\u103E\u1010\u1005\u103A\u1006\u1004\u1037\u103A \u1015\u103C\u102C\u101C\u1032\u1037\u1014\u1031\u101E\u1031\u102C \u1015\u1004\u103A\u101C\u101A\u103A\u1015\u103C\u1004\u103A\u101B\u103E\u102F\u1001\u1004\u103A\u1038\u1000\u102D\u102F \u1000\u103C\u100A\u1037\u103A\u101B\u103E\u102F\u1001\u1036\u1005\u102C\u1038\u101B\u1004\u103A\u1038 King Size \u1000\u102F\u1010\u1004\u103A\u1000\u103C\u102E\u1038\u104A \u1021\u102E\u1010\u101C\u102E\u1005\u1000\u103B\u1004\u103A\u1000\u103B\u1031\u102C\u1000\u103A \u101B\u1031\u1001\u103B\u102D\u102F\u1038\u1001\u1014\u103A\u1038\u1014\u103E\u1004\u1037\u103A \u1001\u1031\u1010\u103A\u1019\u102E\u1016\u103B\u1031\u102C\u103A\u1016\u103C\u1031\u101B\u1031\u1038\u1005\u1014\u1005\u103A\u1019\u103B\u102C\u1038\u1016\u103C\u1004\u1037\u103A \u101E\u1000\u103A\u101E\u1031\u102C\u1004\u1037\u103A\u101E\u1000\u103A\u101E\u102C \u1021\u1014\u102C\u1038\u101A\u1030\u101C\u102D\u102F\u1000\u103A\u1015\u102B\u104B",
      price_per_night: 450,
      max_adults: 2,
      max_children: 1,
      size_sqm: 55,
      bed_type: "King Size \u1000\u102F\u1010\u1004\u103A\u1000\u103C\u102E\u1038",
      status: "available",
      featured: true,
      images: [
        { id: "img-1", image_url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200", is_primary: true },
        { id: "img-2", image_url: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=1200", is_primary: false }
      ],
      amenities: [
        { id: "am-1", amenity_name: "\u1019\u103C\u1014\u103A\u1014\u103E\u102F\u1014\u103A\u1038\u1019\u103C\u1004\u1037\u103A Wi-Fi", icon: "wifi" },
        { id: "am-2", amenity_name: "\u1015\u1004\u103A\u101C\u101A\u103A\u1015\u103C\u1004\u103A\u101B\u103E\u102F\u1001\u1004\u103A\u1038", icon: "eye" },
        { id: "am-3", amenity_name: "\u101C\u1031\u1021\u1031\u1038\u1015\u1031\u1038\u1005\u1000\u103A", icon: "wind" },
        { id: "am-4", amenity_name: "Mini Bar", icon: "coffee" }
      ]
    },
    {
      id: "22222222-2222-2222-2222-222222222002",
      room_number: "202",
      name: "Grand Executive Suite \u2014 \u1021\u1019\u103E\u102F\u1006\u1031\u102C\u1004\u103A \u1021\u1011\u1030\u1038\u1021\u1001\u1014\u103A\u1038\u1010\u103D\u1032",
      room_type_id: "11111111-1111-1111-1111-111111111102",
      description: "\u1021\u1006\u1004\u1037\u103A\u1021\u1010\u1014\u103A\u1038\u1019\u103C\u1004\u1037\u103A \u1001\u101B\u102E\u1038\u101E\u103D\u102C\u1038\u1027\u100A\u1037\u103A\u101E\u100A\u103A\u1019\u103B\u102C\u1038\u1021\u1010\u103D\u1000\u103A \u1021\u1011\u1030\u1038\u1012\u102E\u1007\u102D\u102F\u1004\u103A\u1038\u1011\u102F\u1010\u103A\u1011\u102C\u1038\u1015\u103C\u102E\u1038 \u1000\u102D\u102F\u101A\u103A\u1015\u102D\u102F\u1004\u103A\u1027\u100A\u1037\u103A\u1001\u1014\u103A\u1038\u1004\u101A\u103A\u104A Nespresso \u1000\u1031\u102C\u103A\u1016\u102E\u1018\u102C\u1038\u104A \u1021\u101D\u1010\u103A\u101C\u1032\u1001\u1014\u103A\u1038\u1000\u103B\u101A\u103A\u1014\u103E\u1004\u1037\u103A \u100A\u1014\u1031\u1001\u1004\u103A\u1038 \u1021\u1001\u1019\u1032\u1037 \u101B\u103E\u1014\u103A\u1015\u102D\u1014\u103A\u101D\u1014\u103A\u1006\u1031\u102C\u1004\u103A\u1019\u103E\u102F\u1010\u102D\u102F\u1037 \u1015\u102B\u101D\u1004\u103A\u1015\u102B\u101E\u100A\u103A\u104B",
      price_per_night: 780,
      max_adults: 3,
      max_children: 2,
      size_sqm: 85,
      bed_type: "Super King \u1000\u102F\u1010\u1004\u103A\u1000\u103C\u102E\u1038",
      status: "available",
      featured: true,
      images: [
        { id: "img-3", image_url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200", is_primary: true },
        { id: "img-4", image_url: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&q=80&w=1200", is_primary: false }
      ],
      amenities: [
        { id: "am-5", amenity_name: "Executive Lounge \u101D\u1004\u103A\u1001\u103D\u1004\u1037\u103A", icon: "award" },
        { id: "am-6", amenity_name: "\u101E\u102E\u1038\u101E\u1014\u1037\u103A \u1027\u100A\u1037\u103A\u1001\u1014\u103A\u1038\u1004\u101A\u103A", icon: "home" },
        { id: "am-7", amenity_name: "Nespresso \u1000\u1031\u102C\u103A\u1016\u102E\u1005\u1000\u103A", icon: "coffee" },
        { id: "am-8", amenity_name: "\u1005\u1000\u103B\u1004\u103A\u1000\u103B\u1031\u102C\u1000\u103A \u101B\u1031\u1005\u102D\u1019\u103A\u1000\u1014\u103A", icon: "droplet" }
      ]
    },
    {
      id: "22222222-2222-2222-2222-222222222003",
      room_number: "303",
      name: "Imperial Sunset Penthouse \u2014 \u1014\u1031\u101D\u1004\u103A\u1001\u103B\u102D\u1014\u103A\u101B\u103E\u102F\u1001\u1004\u103A\u1038 Penthouse",
      room_type_id: "11111111-1111-1111-1111-111111111103",
      description: "\u1021\u1015\u1031\u102B\u103A\u1006\u102F\u1036\u1038\u1011\u1015\u103A\u1010\u1005\u103A\u1011\u1015\u103A\u101C\u102F\u1036\u1038\u1000\u102D\u102F \u1014\u1031\u101B\u102C\u101A\u1030\u1011\u102C\u1038\u101E\u1031\u102C \u1024 Penthouse \u1010\u103D\u1004\u103A \u1043\u1046\u1040 \u1012\u102E\u1002\u101B\u102E \u1019\u103C\u1004\u103A\u1000\u103D\u1004\u103A\u1038\u1000\u103B\u101A\u103A\u101B\u103E\u102F\u1001\u1004\u103A\u1038\u104A \u1001\u1031\u102B\u1004\u103A\u1019\u102D\u102F\u1038\u1011\u1015\u103A \u101E\u102E\u1038\u101E\u1014\u1037\u103A Jacuzzi\u104A Grand Piano \u1005\u1014\u1039\u1012\u101B\u102C\u1038\u1000\u103C\u102E\u1038\u1014\u103E\u1004\u1037\u103A \u1042\u1044 \u1014\u102C\u101B\u102E \u101E\u102E\u1038\u101E\u1014\u1037\u103A Butler \u101D\u1014\u103A\u1006\u1031\u102C\u1004\u103A\u1019\u103E\u102F\u1010\u102D\u102F\u1037 \u1015\u102B\u101D\u1004\u103A\u1015\u102B\u101E\u100A\u103A\u104B",
      price_per_night: 1500,
      max_adults: 4,
      max_children: 2,
      size_sqm: 180,
      bed_type: "King Size \u1000\u102F\u1010\u1004\u103A \u1042 \u101C\u102F\u1036\u1038",
      status: "available",
      featured: true,
      images: [
        { id: "img-5", image_url: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&q=80&w=1200", is_primary: true },
        { id: "img-6", image_url: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=1200", is_primary: false }
      ],
      amenities: [
        { id: "am-9", amenity_name: "\u1001\u1031\u102B\u1004\u103A\u1019\u102D\u102F\u1038\u1011\u1015\u103A \u101E\u102E\u1038\u101E\u1014\u1037\u103A Jacuzzi", icon: "hot-tub" },
        { id: "am-10", amenity_name: "\u1042\u1044 \u1014\u102C\u101B\u102E Butler \u101D\u1014\u103A\u1006\u1031\u102C\u1004\u103A\u1019\u103E\u102F", icon: "user-check" },
        { id: "am-11", amenity_name: "Grand Piano \u1005\u1014\u1039\u1012\u101B\u102C\u1038\u1000\u103C\u102E\u1038", icon: "music" }
      ]
    },
    {
      id: "22222222-2222-2222-2222-222222222004",
      room_number: "404",
      name: "Garden Oasis Villa \u2014 \u1025\u101A\u103B\u102C\u1009\u103A\u1021\u1015\u1014\u103A\u1038\u1016\u103C\u1031 \u1017\u102E\u101C\u102C",
      room_type_id: "11111111-1111-1111-1111-111111111104",
      description: "\u1005\u102D\u1019\u103A\u1038\u101C\u1014\u103A\u1038\u1005\u102D\u102F\u1015\u103C\u1031\u101E\u1031\u102C \u1021\u1015\u1030\u1015\u102D\u102F\u1004\u103A\u1038\u1025\u101A\u103B\u102C\u1009\u103A\u1019\u103B\u102C\u1038\u1016\u103C\u1004\u1037\u103A \u101D\u1014\u103A\u1038\u101B\u1036\u1011\u102C\u1038\u101E\u100A\u1037\u103A \u1010\u102D\u1010\u103A\u1006\u102D\u1010\u103A\u1021\u1031\u1038\u1001\u103B\u1019\u103A\u1038\u101E\u1031\u102C \u101E\u102E\u1038\u101E\u1014\u1037\u103A\u1021\u1015\u1014\u103A\u1038\u1016\u103C\u1031\u1014\u1031\u101B\u102C\u1016\u103C\u1005\u103A\u1015\u103C\u102E\u1038 \u1000\u102D\u102F\u101A\u103A\u1015\u102D\u102F\u1004\u103A Plunge Pool \u101B\u1031\u1000\u1030\u1038\u1000\u1014\u103A\u1004\u101A\u103A\u104A \u1015\u103C\u1004\u103A\u1015\u1019\u102D\u102F\u1038\u101B\u1031\u1001\u103B\u102D\u102F\u1038\u1001\u1014\u103A\u1038\u1014\u103E\u1004\u1037\u103A \u1014\u1031\u1015\u1030\u1005\u102C\u101C\u103E\u102F\u1036\u101B\u1014\u103A \u101D\u101B\u1014\u103A\u1010\u102C\u1000\u103B\u101A\u103A\u1010\u102D\u102F\u1037 \u1015\u102B\u101D\u1004\u103A\u1015\u102B\u101E\u100A\u103A\u104B",
      price_per_night: 1200,
      max_adults: 4,
      max_children: 2,
      size_sqm: 150,
      bed_type: "California King \u1000\u102F\u1010\u1004\u103A\u1000\u103C\u102E\u1038",
      status: "available",
      featured: true,
      images: [
        { id: "img-7", image_url: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200", is_primary: true }
      ],
      amenities: [
        { id: "am-12", amenity_name: "\u101E\u102E\u1038\u101E\u1014\u1037\u103A Plunge Pool \u101B\u1031\u1000\u1030\u1038\u1000\u1014\u103A", icon: "waves" },
        { id: "am-13", amenity_name: "\u1021\u1015\u1030\u1015\u102D\u102F\u1004\u103A\u1038 \u1025\u101A\u103B\u102C\u1009\u103A\u101D\u101B\u1014\u103A\u1010\u102C", icon: "sun" }
      ]
    },
    {
      id: "22222222-2222-2222-2222-222222222005",
      room_number: "105",
      name: "Classic City View Room \u2014 \u1019\u103C\u102D\u102F\u1037\u1015\u103C\u101B\u103E\u102F\u1001\u1004\u103A\u1038 \u1002\u1014\u1039\u1011\u101D\u1004\u103A\u1021\u1001\u1014\u103A\u1038",
      room_type_id: "11111111-1111-1111-1111-111111111101",
      description: "\u101E\u1000\u103A\u101D\u1004\u103A\u101C\u103E\u102F\u1015\u103A\u101B\u103E\u102C\u1038\u1014\u1031\u101E\u1031\u102C \u1019\u103C\u102D\u102F\u1037\u1015\u103C\u1000\u1031\u102C\u1004\u103A\u1038\u1000\u1004\u103A\u101A\u1036\u101B\u103E\u102F\u1001\u1004\u103A\u1038\u1000\u102D\u102F \u1000\u103C\u100A\u1037\u103A\u101B\u103E\u102F\u1001\u1036\u1005\u102C\u1038\u1014\u102D\u102F\u1004\u103A\u101E\u100A\u1037\u103A \u101E\u1015\u103A\u101B\u1015\u103A\u1010\u102D\u1010\u103A\u1006\u102D\u1010\u103A\u101E\u1031\u102C \u1021\u1001\u1014\u103A\u1038\u1016\u103C\u1005\u103A\u1015\u103C\u102E\u1038 \u1019\u103C\u1014\u103A\u1014\u103E\u102F\u1014\u103A\u1038\u1019\u103C\u1004\u1037\u103A Wi-Fi\u104A \u1014\u1030\u1038\u100A\u1036\u1037\u101E\u1031\u102C \u100A\u101D\u1010\u103A\u101B\u102F\u1036\u1019\u103B\u102C\u1038\u1014\u103E\u1004\u1037\u103A \u1021\u1006\u1004\u1037\u103A\u1019\u103C\u1004\u1037\u103A \u101B\u1031\u1001\u103B\u102D\u102F\u1038\u1001\u1014\u103A\u1038\u101E\u102F\u1036\u1038\u1015\u1005\u1039\u1005\u100A\u103A\u1038\u1019\u103B\u102C\u1038 \u1015\u103C\u100A\u1037\u103A\u1005\u102F\u1036\u1005\u103D\u102C \u1015\u102B\u101D\u1004\u103A\u1015\u102B\u101E\u100A\u103A\u104B",
      price_per_night: 320,
      max_adults: 2,
      max_children: 1,
      size_sqm: 42,
      bed_type: "Queen Size \u1000\u102F\u1010\u1004\u103A\u1000\u103C\u102E\u1038",
      status: "available",
      featured: false,
      images: [
        { id: "img-8", image_url: "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=format&fit=crop&q=80&w=1200", is_primary: true }
      ],
      amenities: [
        { id: "am-14", amenity_name: "\u1019\u103C\u1014\u103A\u1014\u103E\u102F\u1014\u103A\u1038\u1019\u103C\u1004\u1037\u103A Wi-Fi", icon: "wifi" },
        { id: "am-15", amenity_name: "\u1019\u103C\u102D\u102F\u1037\u1015\u103C\u101B\u103E\u102F\u1001\u1004\u103A\u1038", icon: "building" }
      ]
    }
  ],
  bookings: [
    {
      id: "b-1",
      booking_reference: "LUXE-98214",
      user_id: "user-demo-1",
      room_id: "22222222-2222-2222-2222-222222222001",
      check_in_date: "2026-06-10",
      check_out_date: "2026-06-15",
      adults: 2,
      children: 0,
      total_nights: 5,
      price_per_night: 450,
      tax_amount: 337.5,
      total_price: 2587.5,
      status: "confirmed",
      payment_status: "paid",
      special_requests: "High floor preferred, honeymoon setup.",
      guest_full_name: "Eleanor Vance",
      guest_email: "eleanor.vance@example.com",
      guest_phone: "+1 (555) 234-5678",
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  profiles: [
    {
      id: "user-admin",
      email: "admin@luxehotel.com",
      full_name: "Arthur Pendelton (Admin)",
      phone: "+1 (555) 000-LUXE",
      role: "admin",
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "user-demo-1",
      email: "eleanor.vance@example.com",
      full_name: "Eleanor Vance",
      phone: "+1 (555) 234-5678",
      role: "customer",
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  payments: [
    {
      id: "p-1",
      booking_id: "b-1",
      stripe_session_id: "cs_test_mock_98214",
      stripe_payment_intent_id: "pi_test_mock_98214",
      amount: 2587.5,
      currency: "usd",
      status: "succeeded",
      payment_method: "card",
      receipt_url: "https://pay.stripe.com/receipts/mock",
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  concierge_requests: [],
  admin_password_hash: ""
};
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}
function timingSafeEqualStr(a, b) {
  const aHash = crypto.createHash("sha256").update(a).digest();
  const bHash = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}
function sanitizeUser(profile) {
  const { password_hash: _ignored, ...safe } = profile;
  return safe;
}
function signToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      exp: Date.now() + 1e3 * 60 * 60 * 12
    })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (!decoded.sub || typeof decoded.exp !== "number" || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
function loadDb() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed.concierge_requests)) {
        parsed.concierge_requests = [];
      }
      if (typeof parsed.admin_password_hash !== "string") {
        parsed.admin_password_hash = "";
      }
      return parsed;
    }
  } catch (e) {
    console.error("Error loading DB file:", e);
  }
  return defaultDb;
}
function saveDb(db2) {
  try {
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(db2, null, 2), "utf-8");
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (e) {
    console.error("Error saving DB file:", e);
  }
}
var db = loadDb();
function getEnvAdminPasscode() {
  return (process.env.ADMIN_PASSCODE || "").trim();
}
function isAdminConfigured() {
  return Boolean(getEnvAdminPasscode() || db.admin_password_hash);
}
function getAuthUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const profile = db.profiles.find((p) => p.id === payload.sub);
  if (!profile) return null;
  return sanitizeUser(profile);
}
function requireAuth(req, res, next) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Authentication required. Please sign in." });
  }
  req.authUser = user;
  next();
}
function requireAdmin(req, res, next) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Administrator authentication required." });
  }
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Administrator privileges required." });
  }
  req.authUser = user;
  next();
}
async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "1mb" }));
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    next();
  });
  app.get("/api/settings", (req, res) => {
    res.json(db.settings);
  });
  app.put("/api/settings", requireAdmin, (req, res) => {
    const allowed = ["hotel_name", "tagline", "email", "phone", "address", "check_in_time", "check_out_time", "cancellation_policy", "currency", "currency_symbol"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== void 0) {
        updates[key] = String(req.body[key]);
      }
    }
    db.settings = { ...db.settings, ...updates };
    saveDb(db);
    res.json(db.settings);
  });
  app.get("/api/room-types", (req, res) => {
    res.json(db.room_types);
  });
  app.get("/api/rooms", (req, res) => {
    let rooms = db.rooms.map((room) => ({
      ...room,
      room_type: db.room_types.find((rt) => rt.id === room.room_type_id)
    }));
    const { type, min_price, max_price, adults, featured, search, check_in, check_out } = req.query;
    if (check_in !== void 0 || check_out !== void 0) {
      const checkInStr = typeof check_in === "string" ? check_in.trim() : "";
      const checkOutStr = typeof check_out === "string" ? check_out.trim() : "";
      const parsedIn = parseUtcDate(checkInStr);
      const parsedOut = parseUtcDate(checkOutStr);
      if (!parsedIn || !parsedOut || checkOutStr <= checkInStr) {
        return res.status(400).json({ error: "Invalid check-in or check-out date range." });
      }
      rooms = rooms.filter((r) => {
        if (r.status !== "available") return false;
        const hasOverlap = db.bookings.some(
          (b) => b.room_id === r.id && b.status !== "cancelled" && !(checkOutStr <= b.check_in_date || checkInStr >= b.check_out_date)
        );
        return !hasOverlap;
      });
    }
    if (type) {
      rooms = rooms.filter((r) => r.room_type_id === type || r.room_type?.slug === type);
    }
    if (min_price !== void 0 && min_price !== "" && !Number.isNaN(Number(min_price))) {
      rooms = rooms.filter((r) => r.price_per_night >= Number(min_price));
    }
    if (max_price !== void 0 && max_price !== "" && !Number.isNaN(Number(max_price))) {
      rooms = rooms.filter((r) => r.price_per_night <= Number(max_price));
    }
    if (adults !== void 0 && adults !== "" && !Number.isNaN(Number(adults))) {
      rooms = rooms.filter((r) => r.max_adults >= Number(adults));
    }
    if (featured === "true") {
      rooms = rooms.filter((r) => r.featured);
    }
    if (search) {
      const q = String(search).toLowerCase();
      rooms = rooms.filter((r) => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
    }
    res.json(rooms);
  });
  app.get("/api/rooms/:id", (req, res) => {
    const room = db.rooms.find((r) => r.id === req.params.id);
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }
    const fullRoom = {
      ...room,
      room_type: db.room_types.find((rt) => rt.id === room.room_type_id)
    };
    res.json(fullRoom);
  });
  app.post("/api/rooms", requireAdmin, (req, res) => {
    const { room_number, name, room_type_id, description, price_per_night, max_adults, max_children, size_sqm, bed_type, status, featured, images, image_url, amenities } = req.body;
    if (!name || !room_number || price_per_night === void 0) {
      return res.status(400).json({ error: "Room name, room number, and price are required." });
    }
    const newRoom = {
      id: "room-" + Date.now(),
      room_number: String(room_number),
      name: String(name),
      room_type_id: String(room_type_id || db.room_types[0]?.id || ""),
      description: String(description || ""),
      price_per_night: Math.max(0, Number(price_per_night)),
      max_adults: Math.max(1, Number(max_adults) || 2),
      max_children: Math.max(0, Number(max_children) || 1),
      size_sqm: Math.max(10, Number(size_sqm) || 45),
      bed_type: String(bed_type || "King Size Bed"),
      status: ["available", "maintenance", "cleaning"].includes(status) ? status : "available",
      featured: Boolean(featured),
      images: Array.isArray(images) && images.length > 0 ? images : [{ id: "img-" + Date.now(), image_url: image_url || "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200", is_primary: true }],
      amenities: Array.isArray(amenities) && amenities.length > 0 ? amenities : [{ id: "am-" + Date.now(), amenity_name: "High-Speed Wi-Fi", icon: "wifi" }]
    };
    db.rooms.push(newRoom);
    saveDb(db);
    res.status(201).json(newRoom);
  });
  app.put("/api/rooms/:id", requireAdmin, (req, res) => {
    const idx = db.rooms.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: "Room not found" });
    }
    const updates = {};
    if (req.body.room_number !== void 0) updates.room_number = String(req.body.room_number).trim();
    if (req.body.name !== void 0) updates.name = String(req.body.name).trim();
    if (req.body.room_type_id !== void 0) updates.room_type_id = String(req.body.room_type_id).trim();
    if (req.body.description !== void 0) updates.description = String(req.body.description);
    if (req.body.bed_type !== void 0) updates.bed_type = String(req.body.bed_type).trim();
    if (req.body.featured !== void 0) updates.featured = Boolean(req.body.featured);
    if (req.body.price_per_night !== void 0) {
      const price = Number(req.body.price_per_night);
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({ error: "Price per night must be a valid non-negative number." });
      }
      updates.price_per_night = price;
    }
    if (req.body.max_adults !== void 0) {
      const maxAdults = Number(req.body.max_adults);
      if (!Number.isInteger(maxAdults) || maxAdults < 1) {
        return res.status(400).json({ error: "Maximum adults must be at least 1." });
      }
      updates.max_adults = maxAdults;
    }
    if (req.body.max_children !== void 0) {
      const maxChildren = Number(req.body.max_children);
      if (!Number.isInteger(maxChildren) || maxChildren < 0) {
        return res.status(400).json({ error: "Maximum children must be 0 or greater." });
      }
      updates.max_children = maxChildren;
    }
    if (req.body.size_sqm !== void 0) {
      const sizeSqm = Number(req.body.size_sqm);
      if (!Number.isFinite(sizeSqm) || sizeSqm < 10) {
        return res.status(400).json({ error: "Room size must be at least 10 sqm." });
      }
      updates.size_sqm = sizeSqm;
    }
    if (req.body.status !== void 0) {
      if (!["available", "maintenance", "cleaning"].includes(req.body.status)) {
        return res.status(400).json({ error: "Invalid room status." });
      }
      updates.status = req.body.status;
    }
    db.rooms[idx] = { ...db.rooms[idx], ...updates };
    saveDb(db);
    res.json(db.rooms[idx]);
  });
  app.delete("/api/rooms/:id", requireAdmin, (req, res) => {
    const idx = db.rooms.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: "Room not found" });
    }
    db.rooms.splice(idx, 1);
    saveDb(db);
    res.json({ success: true });
  });
  app.get("/api/bookings", requireAuth, (req, res) => {
    const { status } = req.query;
    const authUser = req.authUser;
    let list = db.bookings.map((b) => ({
      ...b,
      room: db.rooms.find((r) => r.id === b.room_id)
    }));
    if (authUser.role !== "admin") {
      list = list.filter((b) => b.user_id === authUser.id);
    }
    if (status) {
      list = list.filter((b) => b.status === status);
    }
    res.json(list);
  });
  app.get("/api/bookings/:id", requireAuth, (req, res) => {
    const booking = db.bookings.find((b) => b.id === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    const authUser = req.authUser;
    if (authUser.role !== "admin" && booking.user_id !== authUser.id) {
      return res.status(403).json({ error: "Forbidden: You do not have access to this booking." });
    }
    const fullBooking = {
      ...booking,
      room: db.rooms.find((r) => r.id === booking.room_id),
      payment: db.payments.find((p) => p.booking_id === booking.id)
    };
    res.json(fullBooking);
  });
  app.post("/api/bookings", (req, res) => {
    const { room_id, check_in_date, check_out_date, adults, children, guest_full_name, guest_email, guest_phone, special_requests } = req.body;
    const cleanName = typeof guest_full_name === "string" ? guest_full_name.trim() : "";
    const cleanEmail = typeof guest_email === "string" ? guest_email.trim() : "";
    const cleanPhone = typeof guest_phone === "string" ? guest_phone.trim() : "";
    const checkInStr = typeof check_in_date === "string" ? check_in_date.trim() : "";
    const checkOutStr = typeof check_out_date === "string" ? check_out_date.trim() : "";
    if (!room_id || !cleanName || !cleanEmail || !cleanPhone || !checkInStr || !checkOutStr) {
      return res.status(400).json({ error: "All required guest and date fields must be provided." });
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid guest email address." });
    }
    const room = db.rooms.find((r) => r.id === room_id);
    if (!room) {
      return res.status(400).json({ error: "Selected room does not exist" });
    }
    if (room.status !== "available") {
      return res.status(400).json({ error: "Selected room is currently unavailable for booking." });
    }
    const checkIn = parseUtcDate(checkInStr);
    const checkOut = parseUtcDate(checkOutStr);
    if (!checkIn || !checkOut) {
      return res.status(400).json({ error: "Invalid check-in or check-out date format (YYYY-MM-DD required)." });
    }
    if (checkInStr < getUtcTodayStr()) {
      return res.status(400).json({ error: "Past dates cannot be booked." });
    }
    if (checkOutStr <= checkInStr) {
      return res.status(400).json({ error: "Check-out date must be after check-in date." });
    }
    const adultsNum = adults === void 0 ? 1 : Number(adults);
    const childrenNum = children === void 0 ? 0 : Number(children);
    if (!Number.isInteger(adultsNum) || adultsNum < 1 || adultsNum > room.max_adults) {
      return res.status(400).json({ error: `Adults must be between 1 and ${room.max_adults} for this room.` });
    }
    if (!Number.isInteger(childrenNum) || childrenNum < 0 || childrenNum > room.max_children) {
      return res.status(400).json({ error: `Children must be between 0 and ${room.max_children} for this room.` });
    }
    const overlapping = db.bookings.find(
      (b) => b.room_id === room_id && b.status !== "cancelled" && !(checkOutStr <= b.check_in_date || checkInStr >= b.check_out_date)
    );
    if (overlapping) {
      return res.status(400).json({ error: "Selected room is already booked for these dates. Please choose different dates or another room." });
    }
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const total_nights = Math.round(diffTime / (1e3 * 60 * 60 * 24));
    const price_per_night = room.price_per_night;
    const subtotal = total_nights * price_per_night;
    const tax_amount = Math.round(subtotal * 0.15 * 100) / 100;
    const total_price = Math.round((subtotal + tax_amount) * 100) / 100;
    const booking_reference = "LUXE-" + Math.floor(1e4 + Math.random() * 9e4);
    const authUser = getAuthUser(req);
    const newBooking = {
      id: "booking-" + Date.now(),
      booking_reference,
      user_id: authUser ? authUser.id : "user-guest",
      room_id,
      check_in_date: checkInStr,
      check_out_date: checkOutStr,
      adults: adultsNum,
      children: childrenNum,
      total_nights,
      price_per_night,
      tax_amount,
      total_price,
      status: "pending",
      payment_status: "unpaid",
      special_requests: typeof special_requests === "string" ? special_requests.trim() : "",
      guest_full_name: cleanName,
      guest_email: cleanEmail,
      guest_phone: cleanPhone,
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.bookings.push(newBooking);
    saveDb(db);
    res.status(201).json(newBooking);
  });
  app.put("/api/bookings/:id/status", requireAuth, (req, res) => {
    const { status, payment_status } = req.body;
    const booking = db.bookings.find((b) => b.id === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    const authUser = req.authUser;
    if (authUser.role !== "admin") {
      if (booking.user_id !== authUser.id) {
        return res.status(403).json({ error: "Forbidden: You can only update your own bookings." });
      }
      if (status !== "cancelled" || payment_status !== void 0) {
        return res.status(403).json({ error: "Forbidden: Customers can only cancel their own bookings." });
      }
    }
    const validStatuses = ["pending", "confirmed", "checked_in", "checked_out", "cancelled"];
    const validPaymentStatuses = ["unpaid", "paid", "refunded", "failed"];
    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid booking status." });
      }
      booking.status = status;
    }
    if (payment_status && authUser.role === "admin") {
      if (!validPaymentStatuses.includes(payment_status)) {
        return res.status(400).json({ error: "Invalid payment status." });
      }
      booking.payment_status = payment_status;
    }
    saveDb(db);
    res.json(booking);
  });
  app.post("/api/payments/create-checkout-session", async (req, res) => {
    const { booking_id, success_url, cancel_url } = req.body;
    const booking = db.bookings.find((b) => b.id === booking_id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    const authUser = getAuthUser(req);
    if (booking.user_id && booking.user_id !== "user-guest") {
      if (!authUser || authUser.role !== "admin" && authUser.id !== booking.user_id) {
        return res.status(403).json({ error: "Forbidden: You do not have permission to pay for this booking." });
      }
    }
    if (booking.status === "cancelled") {
      return res.status(400).json({ error: "Cannot initiate payment for a cancelled booking." });
    }
    if (booking.payment_status === "paid") {
      return res.status(400).json({ error: "This booking has already been paid." });
    }
    const envOrigin = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
    const reqHost = req.get("host");
    const requestOrigin = reqHost ? `${req.protocol}://${reqHost}` : "";
    const primaryOrigin = envOrigin || requestOrigin;
    const allowedOrigins = new Set([envOrigin, requestOrigin].filter(Boolean));
    const defaultSuccessUrl = `${primaryOrigin}/payment-success?session_id={CHECKOUT_SESSION_ID}&booking_id=${encodeURIComponent(booking.id)}`;
    const defaultCancelUrl = `${primaryOrigin}/rooms`;
    const safeSuccessUrl = sanitizeRedirectUrl(success_url, defaultSuccessUrl, allowedOrigins, primaryOrigin);
    const safeCancelUrl = sanitizeRedirectUrl(cancel_url, defaultCancelUrl, allowedOrigins, primaryOrigin);
    if (!stripe) {
      const mockSessionId = "cs_test_fallback_" + crypto.randomUUID();
      booking.status = "confirmed";
      booking.payment_status = "paid";
      db.payments.push({
        id: "pay-" + Date.now(),
        booking_id: booking.id,
        stripe_session_id: mockSessionId,
        amount: booking.total_price,
        currency: "usd",
        status: "succeeded",
        created_at: (/* @__PURE__ */ new Date()).toISOString()
      });
      saveDb(db);
      return res.json({
        url: `/payment-success?session_id=${encodeURIComponent(mockSessionId)}&booking_id=${encodeURIComponent(booking.id)}`,
        fallback: true
      });
    }
    try {
      const room = db.rooms.find((r) => r.id === booking.room_id);
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: room ? room.name : "Luxe Hotel Room Booking",
                description: `Check-in: ${booking.check_in_date} to Check-out: ${booking.check_out_date} (${booking.total_nights} nights)`
              },
              unit_amount: Math.round(booking.total_price * 100)
            },
            quantity: 1
          }
        ],
        mode: "payment",
        success_url: safeSuccessUrl,
        cancel_url: safeCancelUrl,
        metadata: {
          booking_id: booking.id,
          booking_reference: booking.booking_reference
        }
      });
      db.payments.push({
        id: "pay-" + Date.now(),
        booking_id: booking.id,
        stripe_session_id: session.id,
        amount: booking.total_price,
        currency: "usd",
        status: "pending",
        created_at: (/* @__PURE__ */ new Date()).toISOString()
      });
      saveDb(db);
      res.json({ url: session.url, session_id: session.id });
    } catch (err) {
      console.error("Stripe checkout session creation failed:", err?.message || err);
      return res.status(502).json({ error: "Unable to initialize Stripe checkout session. Please try again." });
    }
  });
  app.post("/api/payments/verify", async (req, res) => {
    const { booking_id, session_id } = req.body;
    if (!booking_id) {
      return res.status(400).json({ error: "booking_id is required." });
    }
    const booking = db.bookings.find((b) => b.id === booking_id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    const authUser = getAuthUser(req);
    const isAuthorizedOwnerOrAdmin = Boolean(
      authUser && (authUser.role === "admin" || authUser.id === booking.user_id)
    );
    if (booking.user_id && booking.user_id !== "user-guest" && !isAuthorizedOwnerOrAdmin) {
      return res.status(403).json({ error: "Forbidden: You do not have permission to verify this booking." });
    }
    const sessionIdStr = typeof session_id === "string" ? session_id.trim() : "";
    if (booking.payment_status === "paid") {
      const hasMatchingSucceededPayment = Boolean(
        sessionIdStr && db.payments.some(
          (p) => p.booking_id === booking.id && p.stripe_session_id === sessionIdStr && p.status === "succeeded"
        )
      );
      if (!isAuthorizedOwnerOrAdmin && !hasMatchingSucceededPayment) {
        return res.status(403).json({ error: "Forbidden: Valid payment session_id is required to view verification." });
      }
      return res.json({ success: true, booking });
    }
    if (!sessionIdStr) {
      return res.status(400).json({ error: "session_id is required to verify payment." });
    }
    if (stripe) {
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionIdStr);
        if (session.payment_status !== "paid" || session.metadata?.booking_id !== booking.id) {
          return res.status(400).json({ error: "Stripe payment has not been completed for this booking." });
        }
      } catch {
        return res.status(400).json({ error: "Unable to verify Stripe payment session." });
      }
    } else {
      const paymentRecord = db.payments.find(
        (p) => p.booking_id === booking_id && p.stripe_session_id === sessionIdStr
      );
      if (!paymentRecord) {
        return res.status(400).json({ error: "Payment session not found for this booking." });
      }
    }
    booking.status = "confirmed";
    booking.payment_status = "paid";
    const payment = db.payments.find((p) => p.booking_id === booking_id && p.stripe_session_id === sessionIdStr) || db.payments.find((p) => p.booking_id === booking_id);
    if (payment) {
      payment.status = "succeeded";
    } else {
      db.payments.push({
        id: "pay-" + Date.now(),
        booking_id: booking.id,
        stripe_session_id: sessionIdStr,
        amount: booking.total_price,
        currency: "usd",
        status: "succeeded",
        created_at: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    saveDb(db);
    res.json({ success: true, booking });
  });
  app.get("/api/analytics", requireAdmin, (req, res) => {
    const totalRooms = db.rooms.length;
    const confirmedBookings = db.bookings.filter((b) => b.status === "confirmed" || b.status === "checked_in");
    const pendingBookings = db.bookings.filter((b) => b.status === "pending");
    const totalRevenue = db.payments.filter((p) => p.status === "succeeded").reduce((acc, p) => acc + Number(p.amount), 0);
    const occupancyRate = totalRooms > 0 ? Math.round(confirmedBookings.length / totalRooms * 100) : 0;
    res.json({
      total_rooms: totalRooms,
      available_rooms: db.rooms.filter((r) => r.status === "available").length,
      occupied_rooms: confirmedBookings.length,
      total_bookings: db.bookings.length,
      pending_bookings: pendingBookings.length,
      confirmed_bookings: confirmedBookings.length,
      total_revenue: totalRevenue,
      occupancy_rate: occupancyRate
    });
  });
  app.get("/api/customers", requireAdmin, (req, res) => {
    res.json(db.profiles.map(sanitizeUser));
  });
  app.get("/api/payments", requireAdmin, (req, res) => {
    const list = db.payments.map((p) => ({
      ...p,
      booking: db.bookings.find((b) => b.id === p.booking_id)
    }));
    res.json(list);
  });
  app.get("/api/concierge-requests", requireAuth, (req, res) => {
    const authUser = req.authUser;
    let list = db.concierge_requests || [];
    if (authUser.role !== "admin") {
      list = list.filter((r) => r.user_id === authUser.id);
    }
    res.json(list);
  });
  app.post("/api/concierge-requests", (req, res) => {
    const { experience_id, experience_title, package_option, preferred_date, preferred_time, guests, guest_name, guest_email, notes } = req.body;
    const cleanName = typeof guest_name === "string" ? guest_name.trim() : "";
    const cleanEmail = typeof guest_email === "string" ? guest_email.trim() : "";
    const cleanDate = typeof preferred_date === "string" ? preferred_date.trim() : "";
    if (!experience_id || !experience_title || !cleanDate || !cleanName || !cleanEmail) {
      return res.status(400).json({ error: "Please complete all required reservation fields." });
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (!parseUtcDate(cleanDate)) {
      return res.status(400).json({ error: "Invalid preferred date format." });
    }
    const guestsNum = guests === void 0 ? 2 : Number(guests);
    if (!Number.isInteger(guestsNum) || guestsNum < 1 || guestsNum > 20) {
      return res.status(400).json({ error: "Guest count must be between 1 and 20." });
    }
    if (!Array.isArray(db.concierge_requests)) {
      db.concierge_requests = [];
    }
    const authUser = getAuthUser(req);
    const newRequest = {
      id: "exp-" + Date.now(),
      reference: "LUXE-EXP-" + Math.floor(1e4 + Math.random() * 9e4),
      user_id: authUser ? authUser.id : "user-guest",
      experience_id: String(experience_id),
      experience_title: String(experience_title),
      package_option: String(package_option || "Standard Luxury Experience"),
      preferred_date: cleanDate,
      preferred_time: String(preferred_time || "19:00"),
      guests: guestsNum,
      guest_name: cleanName,
      guest_email: cleanEmail,
      notes: String(notes || ""),
      status: "pending",
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.concierge_requests.unshift(newRequest);
    saveDb(db);
    res.status(201).json(newRequest);
  });
  app.put("/api/concierge-requests/:id/status", requireAdmin, (req, res) => {
    const { status } = req.body;
    const valid = ["pending", "confirmed", "completed", "cancelled"];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: "Invalid concierge request status." });
    }
    const item = (db.concierge_requests || []).find((r) => r.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: "Concierge request not found" });
    }
    item.status = status;
    saveDb(db);
    res.json(item);
  });
  app.get("/api/auth/admin-status", (req, res) => {
    res.json({
      configured: isAdminConfigured(),
      envManaged: Boolean(getEnvAdminPasscode()),
      adminEmail: "admin@luxehotel.com"
    });
  });
  app.post("/api/auth/admin-setup", (req, res) => {
    if (isAdminConfigured()) {
      return res.status(409).json({ error: "Admin password has already been configured." });
    }
    const { password } = req.body;
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ error: "Admin password must be at least 8 characters long." });
    }
    let adminUser = db.profiles.find((p) => p.role === "admin");
    if (!adminUser) {
      adminUser = {
        id: "user-admin",
        email: "admin@luxehotel.com",
        full_name: "Arthur Pendelton (Admin)",
        phone: "+1 (555) 000-LUXE",
        role: "admin",
        created_at: (/* @__PURE__ */ new Date()).toISOString()
      };
      db.profiles.push(adminUser);
    }
    db.admin_password_hash = hashPassword(password);
    saveDb(db);
    res.status(201).json({ user: sanitizeUser(adminUser), token: signToken(adminUser) });
  });
  app.post("/api/auth/change-admin-password", requireAdmin, (req, res) => {
    if (getEnvAdminPasscode()) {
      return res.status(400).json({ error: "Admin password is managed by the ADMIN_PASSCODE environment secret." });
    }
    const { current_password, new_password } = req.body;
    if (typeof current_password !== "string" || !verifyPassword(current_password, db.admin_password_hash)) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }
    if (typeof new_password !== "string" || new_password.length < 8) {
      return res.status(400).json({ error: "New admin password must be at least 8 characters long." });
    }
    db.admin_password_hash = hashPassword(new_password);
    saveDb(db);
    res.json({ success: true });
  });
  app.get("/api/auth/me", requireAuth, (req, res) => {
    res.json({ user: req.authUser });
  });
  app.post("/api/auth/demo-customer", (req, res) => {
    const demoUser = db.profiles.find((p) => p.id === "user-demo-1" && p.role === "customer");
    if (!demoUser) {
      return res.status(404).json({ error: "Demo customer profile unavailable." });
    }
    res.json({ user: sanitizeUser(demoUser), token: signToken(demoUser) });
  });
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.profiles.find((p) => p.email.toLowerCase() === normalizedEmail);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (user.role === "admin" || normalizedEmail === "admin@luxehotel.com") {
      if (!isAdminConfigured()) {
        return res.status(403).json({
          error: "Admin password is not set yet. Complete the first-time admin setup first.",
          needsAdminSetup: true
        });
      }
      const envPasscode = getEnvAdminPasscode();
      const valid = envPasscode ? timingSafeEqualStr(password, envPasscode) : verifyPassword(password, db.admin_password_hash);
      if (!valid) {
        return res.status(401).json({ error: "Invalid administrator credentials." });
      }
      return res.json({ user: sanitizeUser(user), token: signToken(user) });
    }
    if (!user.password_hash) {
      return res.status(401).json({ error: "Please create a new account or use Demo Customer access." });
    }
    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    res.json({ user: sanitizeUser(user), token: signToken(user) });
  });
  app.post("/api/auth/register", (req, res) => {
    const { email, full_name, phone, password } = req.body;
    const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail) || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "Valid email and password (at least 6 characters) are required." });
    }
    const existing = db.profiles.find((p) => p.email.toLowerCase() === trimmedEmail);
    if (existing) {
      return res.status(400).json({ error: "Email already registered." });
    }
    const newUser = {
      id: "user-" + Date.now(),
      email: trimmedEmail,
      full_name: String(full_name || trimmedEmail.split("@")[0]).trim(),
      phone: String(phone || "").trim(),
      role: "customer",
      password_hash: hashPassword(password),
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.profiles.push(newUser);
    saveDb(db);
    res.status(201).json({ user: sanitizeUser(newUser), token: signToken(newUser) });
  });
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  app.use((err, req, res, _next) => {
    console.error("Unhandled server error:", err);
    if (err?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON request payload." });
    }
    if (req.path.startsWith("/api/")) {
      return res.status(500).json({ error: "Internal server error." });
    }
    res.status(500).send("Internal Server Error");
  });
  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }
  const port = process.env.NODE_ENV === "production" ? Number(process.env.PORT || 3e3) : 3e3;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Luxe Hotel server running on http://localhost:${port}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
