import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";
import type { ReportsDispatch, ReportsRootState } from "./reportsStore";

/**
 * Типизированный dispatch для модуля Reports.
 * Используем его в компонентах вместо useDispatch().
 */
export const useReportsDispatch = (): ReportsDispatch => useDispatch<ReportsDispatch>();

/**
 * Типизированный useSelector для модуля Reports.
 * Чтобы не писать в каждом компоненте: useSelector((s: ReportsRootState) => ...)
 */
export const useReportsSelector: TypedUseSelectorHook<ReportsRootState> = useSelector;
