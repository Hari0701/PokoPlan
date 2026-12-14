import React from "react";
import Card from "./Card";
import { fibonacci } from "./Values";

export default function CardView({ selectedValue, disabled, onSelect }) {
  return (
    <div className="flex flex-wrap">
      {fibonacci.func().map((value) => (
        <Card
          key={value}
          value={value}
          selected={selectedValue === value}
          disabled={disabled}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
