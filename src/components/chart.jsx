import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  Line,
} from "recharts";
import { RechartsDevtools } from "@recharts/devtools";
import axios from "axios";
import { useEffect, useState } from "react";
import { UseCityContext } from "../contexts/WeatherContextProvider";
const RenderTempLabel = ({ x, y, value }) => {
  return (
    <>
      <text
        x={x}
        y={y - 15} // Pulls the label 15px above the point
        fill="#ffffff"
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.5))" }}
      >
        {value}°
      </text>
    </>
  );
};

const SimpleAreaChart = () => {
  const [data, setData] = useState("");
  const [is_day, setIs_day] = useState("");
  const { city } = UseCityContext(); //global Conext
  useEffect(() => {
    async function fetchData() {
      let { data } = await axios.get(
        `https://api.weatherapi.com/v1/forecast.json?key=${import.meta.env.VITE_WEATHER_API_KEY}&q=${city}&days=6`,
      );

      const { forecastday } = data.forecast;
      console.log("Our five days forecast = ", forecastday);
      let wow = forecastday.map((e) => {
        return {
          day: new Date(e.date).toLocaleDateString("en-US", {
            weekday: "long",
          }),
          avg_temp: e.day.avgtemp_c,
          text: e.day.condition.text,
          icon: e.day.condition.icon,
        };
      });
      console.log(wow);
      setData(wow);
      const { is_day } = data.current;
      setIs_day(is_day);
    }
    if (city && city !== "undefined") {
      fetchData();
    }
    return () => {};
  }, [city]);

  return (
    <AreaChart
      style={{
        width: "100%",
        maxWidth: "800px",
        maxHeight: "32vh",
        aspectRatio: 1.618,
        position: "absolute",
        left: "100px",
        bottom: "70px",
      }}
      responsive
      data={data || []}
      margin={{
        top: 20,
        right: 20,
        left: 30,
        bottom: 0,
      }}
      onContextMenu={(_, e) => e.preventDefault()}
    >
      {/* <CartesianGrid strokeDasharray="3 3" /> */}
      <XAxis
        dataKey="day"
        // dataKey={`url(${data?.icon})`}
        niceTicks={false}
        axisLine={false}
        tickLine={false}
        tick={{ fill: "rgba(255,255,255,1)", fontSize: 12, fontWeight: "bold" }}
      />
      {/* <YAxis hide={true} width="auto" niceTicks="snap125" /> */}
      <YAxis
        hide={true}
        domain={[
          (dataMin) => Math.floor(dataMin - 3), // Keeps buffer below lowest temp
          (dataMax) => Math.ceil(dataMax + 3), // Keeps buffer above highest temp
        ]} // Sets explicit minimum and maximum values
        tickCount={6} // Controls how many tick marks render (e.g., 0, 10, 20, 30, 40, 50)
        axisLine={false} // Removes the solid vertical line
        tickLine={false} // Removes tiny tick lines pointing to text
        tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 12 }}
        tickFormatter={(val) => `${val}°`} // Formats raw numbers (e.g., 20 -> 20°)
        // dataKey="temp"
        allowDataOverflow={true}
      />
      {/* <YAxis domain={[0, 60]} hide /> */}
      {/* <YAxis
        domain={[
          (dataMin) => Math.floor(dataMin - 8), // Keeps buffer below lowest temp
          (dataMax) => Math.ceil(dataMax + 8), // Keeps buffer above highest temp
        ]}
        hide
      /> */}
      {/* <Tooltip /> */}
      <Tooltip
        contentStyle={{
          backgroundColor: "rgba(15, 23, 42, 0.6)", // Dark background
          borderColor: "rgba(255, 255, 255, 0.2)",
          borderRadius: "8px",
          color: "#ffffff",
        }}
        itemStyle={{ color: "#ffffff", fontWeight: "bold" }}
        labelStyle={{ color: "rgba(255, 255, 255, 0.7)", fontSize: "12px" }}
        formatter={(value) => [`${value}°C`, "Temperature"]}
      />
      <Area
        type="monotoneX"
        dataKey="avg_temp"
        fill={`${is_day === 1 ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.1)"}`}
        stroke="white"
        strokeWidth={3}
        label={<RenderTempLabel />} // Pass custom component here
      ></Area>

      <RechartsDevtools />
    </AreaChart>
  );
};

export default SimpleAreaChart;
