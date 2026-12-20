"use client";
import type { Topic } from "../content/types";
import { demos } from "../content/spatial";
import { Experiment } from "./spatial-lab";
import SpaceLesson from "./space-lesson";
import BlackHole from "./black-hole";
import ModelScene from "./model-scene";
import ConceptScene from "./concept-scene";

export default function LessonScene({ topic }: { topic: Topic }) {
  const { visual, slug } = topic;
  switch (visual) {
    case "relativity":
    case "gravity":
    case "expansion":
      return <SpaceLesson visual={visual} />;
    case "blackhole":
      return (
        <BlackHole>
          <svg
            viewBox="0 0 520 250"
            className="horizon-diagram"
            role="img"
            aria-label="Cross section through a nonrotating black hole. The horizon has radius rₛ and the photon sphere has radius 1.5 rₛ."
          >
            <circle
              cx="150"
              cy="125"
              r="104"
              fill="none"
              stroke="#ffcf82"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <circle
              cx="150"
              cy="125"
              r="69.33"
              fill="black"
              stroke="#8eeaff"
              strokeWidth="2"
            />
            <path d="M150 125h69.33" stroke="#8eeaff" />
            <circle cx="150" cy="125" r="3" fill="white" />
            <text x="176" y="114" fill="white" fontSize="19">
              rₛ
            </text>
            <path d="M240 73H290" stroke="#ffcf82" />
            <path d="M209 161H290" stroke="#8eeaff" />
            <text x="302" y="79" fill="#ffcf82" fontSize="18">
              Photon sphere
            </text>
            <text x="302" y="166" fill="#8eeaff" fontSize="18">
              Event horizon
            </text>
          </svg>
          <p>
            Light can circle a nonrotating black hole at 1.5 times the horizon
            radius. Those orbits are unstable. The shadow seen from far away
            appears larger than the horizon because light bends.
          </p>
        </BlackHole>
      );
    case "calculator": {
      const demo = demos.find(
        (d) => d.lesson === slug && (d.id === "quantum" || d.id === "gates"),
      );
      if (demo)
        return (
          <div className="spatial">
            <Experiment demo={demo} embedded />
          </div>
        );
      return topic.model ? <ModelScene model={topic.model} /> : null;
    }
    default:
      return <ConceptScene visual={visual} />;
  }
}
