import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
import os
import re
import unicodedata
from datetime import datetime

COLOR_ENVIADOS = "#4C72B0"  # azul suave
COLOR_GUARDADOS = "#55A868"  # verde apagado
COLOR_PERDIDOS = "#C44E52"  # rojo ladrillo


def load_experiments(csv_path):
    df = pd.read_csv(csv_path)
    df = df.dropna(how="all")  # Remove empty rows
    df = df.dropna(axis=1, how="all")  # Remove empty columns
    # Convert columns to appropriate types
    for col in df.columns:
        try:
            df[col] = df[col]
        except Exception:
            pass
    # Convert each row to a dictionary
    experiments = df.to_dict(orient="records")
    return experiments


def split_groups(experiments):
    """
    Split experiments into groups separated by empty rows (rows with all NaN values).
    Returns a list of lists (groups of experiments).
    """
    groups = []
    current_group = []
    for exp in experiments:
        # If all values except 'Experimento' are NaN or empty, treat as separator
        if all((v == "" or pd.isnull(v)) for k, v in exp.items() if k != "Experimento"):
            if current_group:
                groups.append(current_group)
                current_group = []
        else:
            current_group.append(exp)
    if current_group:
        groups.append(current_group)
    return groups


def plot_experiments_stack(experiments, group_title=None):
    experiments_valid = [
        exp for exp in experiments if not pd.isnull(exp.get("Experimento"))
    ]
    experiments_valid.sort(key=lambda exp: float(exp.get("SizeBloque", 0)))
    if not experiments_valid:
        print("No hay experimentos válidos para graficar.")
        return
    N = len(experiments_valid)
    ind = np.arange(N)
    width = 0.5
    enviados = [float(exp["Enviados"]) for exp in experiments_valid]
    guardados = [float(exp["Guardados"]) for exp in experiments_valid]
    perdidos = [float(exp["Perdidos"]) for exp in experiments_valid]
    labels = [str(int(exp["SizeBloque"])) for exp in experiments_valid]
    enviados_netos = [max(e - g, 0) for e, g in zip(enviados, guardados)]
    fig = plt.figure(figsize=(10, 7))
    p1 = plt.bar(ind, enviados_netos, width, label="Enviados", color=COLOR_ENVIADOS)
    p2 = plt.bar(
        ind,
        guardados,
        width,
        bottom=enviados_netos,
        label="Guardados y enviados",
        color=COLOR_GUARDADOS,
    )
    enviados_guardados = [e + g for e, g in zip(enviados_netos, guardados)]
    p3 = plt.bar(
        ind,
        perdidos,
        width,
        bottom=enviados_guardados,
        label="Perdidos",
        color=COLOR_PERDIDOS,
    )
    plt.ylabel("Cantidad de datos")
    # if group_title:
    #     plt.title(group_title)
    plt.xticks(ind, labels)
    plt.legend(loc="lower center", bbox_to_anchor=(0.5, -0.15), ncol=3)
    plt.show()
    # Build a safe filename from group_title (fallback to "plot")
    title = group_title or "plot"

    filename = f"{title}.png"

    outdir = os.path.join("./", "figures")
    os.makedirs(outdir, exist_ok=True)
    filepath = os.path.join(outdir, filename)

    fig.savefig(filepath, bbox_inches="tight")
    print(f"Saved figure to {filepath}")


def main():
    experiments = load_experiments("super_resultados.csv")
    # Only keep valid experiments (ignore empty rows)
    experiments_valid = [
        exp for exp in experiments if not pd.isnull(exp.get("Experimento"))
    ]
    # Group every 5 experiments
    groups = [experiments_valid[i : i + 5] for i in range(0, len(experiments_valid), 5)]

    titulos_hardcodeados = [
        "Caso normal (1min y 1min)",
        "Caso normal lento (2min y 2min)",
        "Batería FALLIDA NO USAR",
        "Batería (30sec y 5 min)",
        "Cortes constantes (15sec y 45sec)",
    ]
    titulos_lindos = [
        "60y60",
        "120y120",
        "30y300FALLIDONOUSARNOUSARNOUSAR",
        "30y300",
        "15y45",
    ]

    for i, group in enumerate(groups):
        first_exp = group[0]["Experimento"] if group else "?"
        last_exp = group[-1]["Experimento"] if group else "?"

        titulaso = titulos_lindos[i]
        # titulaso = None

        plot_experiments_stack(group, group_title=titulaso)


if __name__ == "__main__":
    main()
