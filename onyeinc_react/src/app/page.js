"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import LanguageSwitcher from "../components/LocaleSwitcher";
import { useTranslations } from "next-intl";

const FHIRQueryInterface = () => {
  const t = useTranslations("HomePage");
  const exampleQueries = [
    t("exampleQueries.one"),
    t("exampleQueries.two"),
    t("exampleQueries.three"),
    t("exampleQueries.four"),
  ];

  const [query, setQuery] = useState(exampleQueries[0]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const makeFHIR_Request = async () => {
    try {
      setLoading(true);
      const response = await axios.post("http://127.0.0.1:8000/api/query/", {
        query: query,
      });
      console.log(response.data.patients[0].conditions);
      setResults(response.data);
      setLoading(false);
    } catch (error) {
      toast.error(
        `${error.message} — Unable to connect to the server. Please check your internet connection or try again later.`
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    makeFHIR_Request();
  }, []);

  useEffect(() => {
    setQuery(exampleQueries[0]);
  }, [t]);

  // Prepare chart data
  const chartData =
    results &&
    Object.values(
      results.patients.reduce((acc, p) => {
        if (!acc[p.gender])
          acc[p.gender] = { gender: p.gender, count: 0, totalAge: 0 };
        acc[p.gender].count += 1;
        acc[p.gender].totalAge += p.age;
        return acc;
      }, {})
    ).map((g) => ({
      gender: g.gender,
      count: g.count,
      avgAge: (g.totalAge / g.count).toFixed(1),
    }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {t("title", "FHIR NLP Query Interface")}
            </h1>
            <p className="text-sm text-gray-600">
              {t("subtitle", "Natural Language to Healthcare Data")}
            </p>
          </div>

          <div className="flex gap-2">
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-3 relative">
        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-md p-8 pt-3 mb-5">
          <div className="flex justify-between items-center mb-3">
            <div className="text-sm font-semibold text-gray-700">
              {t("enterQuery", "Enter Your Query")}
            </div>

            <button
              onClick={makeFHIR_Request}
              disabled={loading || !query.trim()}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300"
            >
              {loading
                ? t("processing", "Processing...")
                : t("search", "Search FHIR")}
            </button>
          </div>
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setShowSuggestions(false)}
              placeholder={t(
                "placeholder",
                "e.g., Show me all diabetic patients over 50..."
              )}
              className="w-full text-black py-4 px-4 border-2 border-gray-200 rounded-lg focus:border-blue-500"
            />

            {showSuggestions && query && (
              <ul className="absolute left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto z-10">
                {exampleQueries.filter((q) =>
                  q.toLowerCase().includes(query.toLowerCase())
                ).length > 0 ? (
                  exampleQueries
                    .filter((q) =>
                      q.toLowerCase().includes(query.toLowerCase())
                    )
                    .map((suggestion, idx) => (
                      <li
                        key={idx}
                        onMouseDown={() => {
                          setQuery(suggestion);
                          setShowSuggestions(false);
                        }}
                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-gray-700"
                      >
                        {suggestion}
                      </li>
                    ))
                ) : (
                  <li className="px-4 py-2 text-gray-500 italic select-none">
                    {t("noSuggestions", "No suggestions found")}
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>

        <div className="flex justify-between gap-1">
          {/* Chart Section */}
          {results && (
            <div className="bg-white relative border-gray-200 border p-6 rounded-xl shadow-md mb-6 w-[50%] h-[420px]">
              <h2 className="text-lg font-bold text-gray-800 mb-4">
                {t("patientDistribution", "Patient Distribution")}
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="gender" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="count"
                    fill="#2563eb"
                    name={t("numberOfPatients", "Number of Patients")}
                  />
                  <Bar
                    dataKey="avgAge"
                    fill="#f97316"
                    name={t("averageAge", "Average Age")}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Patient Results */}
          {results && (
            <div className="bg-white rounded-xl h-[80vh] w-[50%] overflow-y-scroll border border-gray-200 text-gray-900 shadow-md p-6">
              <h2 className="text-lg font-bold mb-4">
                {t("patientResults", "Patient Results")} ({results.total})
              </h2>

              <div className="space-y-4">
                {results.patients.map((patient) => (
                  <div
                    key={patient.id}
                    className="border border-gray-200 rounded-lg p-5"
                  >
                    <h3 className="text-sm font-semibold text-gray-900">
                      {patient.name[0].given[0]} {patient.name[0].family}
                    </h3>
                    <p className="text-sm text-gray-500">ID: {patient.id}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <p>
                        <span className="text-sm font-semibold text-gray-900">
                          {t("gender", "Gender")}:
                        </span>{" "}
                        {patient.gender}
                      </p>
                      <p>
                        <span className="text-sm font-semibold text-gray-900">
                          {t("age", "Age")}:
                        </span>{" "}
                        {patient.age}
                      </p>
                    </div>
                    {patient.conditions && (
                      <div className="mt-3">
                        <p className="text-xs uppercase font-semibold text-gray-500">
                          {t("diagnoses", "Diagnoses")}:
                        </p>
                        {patient.conditions.length > 0 ? (
                          <div className="flex flex-wrap gap-2 mt-1">
                            {patient.conditions.map((condition, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold"
                              >
                                {condition.display}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 italic mt-1">
                            {t("noConditions", "No conditions found")}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FHIRQueryInterface;
