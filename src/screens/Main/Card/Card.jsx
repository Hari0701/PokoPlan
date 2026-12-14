import React from "react";

export default function Card({ value, selected, disabled, onSelect }) {
  return (
    <div
      onClick={() => !disabled && onSelect(value)}
      className={`block h-30 w-70 p-6 m-4 border rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700 ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
      } ${selected ? "bg-blue border-blue" : "bg-white border-gray-200"}`}
    >
      <h1
        className={`mb-2 text-5xl font-bold tracking-tight dark:text-white ${
          selected ? "text-white" : "text-gray-900"
        }`}
      >
        {value}
      </h1>
    </div>
  );
}
