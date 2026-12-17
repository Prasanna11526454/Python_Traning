"""
Automated Data Analysis Pipeline using Pandas
=============================================
This script performs an end-to-end automated exploratory data analysis (EDA)
on any CSV or Excel dataset, outputting a clean summary report in Markdown/HTML
format along with cleaned data and basic statistical charts.

Requirements:
    pip install pandas numpy matplotlib seaborn openpyxl
"""

import os
import sys
import argparse
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns


def load_data(file_path: str) -> pd.DataFrame:
    """Load dataset from CSV or Excel file."""
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".csv":
        return pd.read_csv(file_path)
    elif ext in [".xls", ".xlsx"]:
        return pd.read_excel(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}. Please use CSV or Excel.")


def generate_sample_data(output_path: str = "sample_sales_data.csv") -> str:
    """Create a sample dataset for demonstration purposes."""
    np.random.seed(42)
    n = 200
    df = pd.DataFrame({
        "Order_ID": range(1001, 1001 + n),
        "Date": pd.date_range(start="2025-01-01", periods=n, freq="D"),
        "Region": np.random.choice(["North", "South", "East", "West"], size=n),
        "Category": np.random.choice(["Electronics", "Clothing", "Home", "Books"], size=n),
        "Units_Sold": np.random.randint(1, 50, size=n),
        "Unit_Price": np.round(np.random.uniform(10.0, 500.0, size=n), 2),
        "Customer_Rating": np.round(np.random.uniform(1.0, 5.0, size=n), 1),
    })
    df["Total_Revenue"] = np.round(df["Units_Sold"] * df["Unit_Price"], 2)

    # Inject realistic anomalies (missing values & duplicates)
    df.loc[np.random.choice(df.index, 10, replace=False), "Customer_Rating"] = np.nan
    df.loc[np.random.choice(df.index, 5, replace=False), "Region"] = np.nan
    df = pd.concat([df, df.iloc[:3]], ignore_index=True)

    df.to_csv(output_path, index=False)
    print(f"[INFO] Generated sample dataset at: {output_path}")
    return output_path


def analyze_data(df: pd.DataFrame, output_dir: str = "eda_output") -> dict:
    """Perform automated exploratory data analysis and save artifacts."""
    os.makedirs(output_dir, exist_ok=True)
    report = {}

    # 1. Dataset Overview
    report["shape"] = df.shape
    report["columns"] = list(df.columns)
    report["dtypes"] = df.dtypes.astype(str).to_dict()
    report["memory_usage_kb"] = round(df.memory_usage(deep=True).sum() / 1024, 2)

    # 2. Data Quality Checks
    missing = df.isnull().sum()
    missing_pct = (missing / len(df)) * 100
    quality_df = pd.DataFrame({
        "Missing_Count": missing,
        "Missing_Percentage": missing_pct.round(2),
        "Unique_Values": df.nunique()
    })
    report["quality"] = quality_df
    report["duplicate_rows"] = int(df.duplicated().sum())

    # 3. Clean Data (Drop duplicates, impute missing values)
    df_clean = df.drop_duplicates().copy()
    num_cols = df_clean.select_dtypes(include=[np.number]).columns.tolist()
    cat_cols = df_clean.select_dtypes(include=["object", "category"]).columns.tolist()

    for col in num_cols:
        if df_clean[col].isnull().any():
            df_clean[col] = df_clean[col].fillna(df_clean[col].median())

    for col in cat_cols:
        if df_clean[col].isnull().any():
            mode_val = df_clean[col].mode()
            fill_val = mode_val[0] if not mode_val.empty else "Unknown"
            df_clean[col] = df_clean[col].fillna(fill_val)

    cleaned_path = os.path.join(output_dir, "cleaned_dataset.csv")
    df_clean.to_csv(cleaned_path, index=False)
    report["cleaned_path"] = cleaned_path

    # 4. Descriptive Statistics
    report["numeric_summary"] = df_clean[num_cols].describe().round(2) if num_cols else pd.DataFrame()
    report["categorical_summary"] = df_clean[cat_cols].describe() if cat_cols else pd.DataFrame()

    # 5. Outlier Detection (IQR Method)
    outliers = {}
    for col in num_cols:
        q1 = df_clean[col].quantile(0.25)
        q3 = df_clean[col].quantile(0.75)
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        outlier_count = int(((df_clean[col] < lower) | (df_clean[col] > upper)).sum())
        outliers[col] = outlier_count
    report["outliers"] = outliers

    # 6. Visualizations
    sns.set_theme(style="whitegrid")

    # Correlation Heatmap
    if len(num_cols) > 1:
        plt.figure(figsize=(10, 8))
        corr = df_clean[num_cols].corr()
        sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", square=True)
        plt.title("Numeric Feature Correlation Heatmap")
        plt.tight_layout()
        corr_plot_path = os.path.join(output_dir, "correlation_heatmap.png")
        plt.savefig(corr_plot_path, dpi=150)
        plt.close()
        report["corr_plot"] = corr_plot_path

    # Numeric Distributions
    if num_cols:
        cols_to_plot = num_cols[:6]
        fig, axes = plt.subplots(nrows=(len(cols_to_plot) + 1) // 2, ncols=2, figsize=(12, 4 * ((len(cols_to_plot) + 1) // 2)))
        axes = axes.flatten()
        for idx, col in enumerate(cols_to_plot):
            sns.histplot(df_clean[col], kde=True, ax=axes[idx], color="steelblue")
            axes[idx].set_title(f"Distribution of {col}")
        for idx in range(len(cols_to_plot), len(axes)):
            axes[idx].set_visible(False)
        plt.tight_layout()
        dist_plot_path = os.path.join(output_dir, "numeric_distributions.png")
        plt.savefig(dist_plot_path, dpi=150)
        plt.close()
        report["dist_plot"] = dist_plot_path

    # Categorical Count Plots
    if cat_cols:
        cols_to_plot = [c for c in cat_cols if df_clean[c].nunique() <= 15][:4]
        if cols_to_plot:
            fig, axes = plt.subplots(nrows=(len(cols_to_plot) + 1) // 2, ncols=2, figsize=(12, 4 * ((len(cols_to_plot) + 1) // 2)))
            axes = axes.flatten()
            for idx, col in enumerate(cols_to_plot):
                sns.countplot(data=df_clean, y=col, ax=axes[idx], order=df_clean[col].value_counts().index, palette="viridis", hue=col, legend=False)
                axes[idx].set_title(f"Category Counts: {col}")
            for idx in range(len(cols_to_plot), len(axes)):
                axes[idx].set_visible(False)
            plt.tight_layout()
            cat_plot_path = os.path.join(output_dir, "categorical_counts.png")
            plt.savefig(cat_plot_path, dpi=150)
            plt.close()
            report["cat_plot"] = cat_plot_path

    return report


def export_markdown_report(report: dict, output_dir: str = "eda_output") -> str:
    """Write the analysis results into a structured Markdown report."""
    md_path = os.path.join(output_dir, "EDA_Report.md")
    with open(md_path, "w", encoding="utf-8") as f:
        f.write("# Automated Exploratory Data Analysis Report\n\n")

        f.write("## 1. Dataset Overview\n")
        f.write(f"- **Rows:** {report['shape'][0]}\n")
        f.write(f"- **Columns:** {report['shape'][1]}\n")
        f.write(f"- **Memory Usage:** {report['memory_usage_kb']} KB\n")
        f.write(f"- **Duplicate Rows Removed:** {report['duplicate_rows']}\n\n")

        f.write("## 2. Data Quality & Missing Values\n")
        f.write(report["quality"].to_markdown() + "\n\n")

        if not report["numeric_summary"].empty:
            f.write("## 3. Numeric Summary Statistics\n")
            f.write(report["numeric_summary"].to_markdown() + "\n\n")

        if not report["categorical_summary"].empty:
            f.write("## 4. Categorical Summary Statistics\n")
            f.write(report["categorical_summary"].to_markdown() + "\n\n")

        f.write("## 5. Outlier Counts (IQR Method)\n")
        for col, count in report["outliers"].items():
            f.write(f"- **{col}:** {count} outliers\n")
        f.write("\n")

        f.write("## 6. Generated Artifacts\n")
        f.write(f"- Cleaned Dataset: `{os.path.basename(report['cleaned_path'])}`\n")
        if "corr_plot" in report:
            f.write(f"- Correlation Heatmap: `{os.path.basename(report['corr_plot'])}`\n")
        if "dist_plot" in report:
            f.write(f"- Numeric Distributions: `{os.path.basename(report['dist_plot'])}`\n")
        if "cat_plot" in report:
            f.write(f"- Categorical Counts: `{os.path.basename(report['cat_plot'])}`\n")

    return md_path


def main():
    parser = argparse.ArgumentParser(description="Automated Data Analysis with Pandas")
    parser.add_argument("--input", "-i", type=str, help="Path to input CSV or Excel file")
    parser.add_argument("--output", "-o", type=str, default="eda_output", help="Output directory")
    args = parser.parse_args()

    print("args ------------ ", args)

    if args.input:
        input_file = args.input
    else:
        # raise Exception("Input file requored --- ")
        print("[INFO] No input file provided. Running in demo mode...")
        input_file = generate_sample_data()

    print(f"[INFO] Loading data from {input_file}...")
    df = load_data(input_file)

    print("[INFO] Running automated analysis...")
    report = analyze_data(df, output_dir=args.output)

    report_path = export_markdown_report(report, output_dir=args.output)
    print(f"[SUCCESS] Analysis complete! Report saved to: {report_path}")


if __name__ == "__main__":
    main()
