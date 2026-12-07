/**
 * CIF Slides Opt-In 3D Exploded-View Addon Bundle Entry
 * Combines Three.js (MIT), Three.js RoomEnvironment & OrbitControls (MIT),
 * and Moh4696/open-3d-skills explode.js (MIT @ commit 53beb89) into a single
 * file://-safe global browser bundle (window.CIFThree) for offline presentations.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Exploder, Labels, Xray, Section, Picker } from "./explode.js";

if (typeof window !== "undefined") {
  window.CIFThree = {
    THREE,
    OrbitControls,
    RoomEnvironment,
    RoundedBoxGeometry,
    Exploder,
    Labels,
    Xray,
    Section,
    Picker
  };
}
