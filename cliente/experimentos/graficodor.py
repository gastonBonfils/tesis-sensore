# Read CSV and generate dictionaries for each experiment
import pandas as pd
import matplotlib.pyplot as plt

import numpy as np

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


# Example usage:
# experiments = lovad_experiments("resultados.csv")
# Now 'experiments' is a list of dicts, one per experiment


# Assuming 'experiments' is your list of dictionaries from the CSV
# Example: experiments = load_experiments('resultados.csv')

# # Filter out experiments with valid 'Experimento' values
# experiments_valid = [exp for exp in experiments if not pd.isnull(exp["Experimento"])]

# N = len(experiments_valid)
# ind = np.arange(N)
# width = 0.35

# # Extract data for plotting
# guardados = [exp["Guardados"] for exp in experiments_valid]
# enviados = [exp["Enviados"] for exp in experiments_valid]

# perdidos = [exp["Perdidos"] for exp in experiments_valid]
# labels = [str(int(exp["Experimento"])) for exp in experiments_valid]

# print("Enviados:", enviados)
# print("Guardados:", guardados)
# print("Perdidos:", perdidos)

# # Subtract Guardados from Enviados (avoid negatives)
# enviados = [max(float(e) - float(g), 0) for e, g in zip(enviados, guardados)]

# # Optional: use zeros for std if not available
# enviados_std = [0] * N
# guardados_std = [0] * N
# perdidos_std = [0] * N

# fig = plt.subplots(figsize=(10, 7))
# # First bar: Enviados (blue)
# p1 = plt.bar(ind, enviados, width, yerr=enviados_std, label="Enviados", color="blue")
# # Second bar: Guardados (light blue), stacked on Enviados
# p2 = plt.bar(
#     ind,
#     guardados,
#     width,
#     bottom=enviados,
#     yerr=guardados_std,
#     label="Guardados",
#     color="#199419",  # light blue
# )
# # Third bar: Perdidos (red), stacked on Enviados+Guardados
# enviados_guardados = [e + g for e, g in zip(enviados, guardados)]
# p3 = plt.bar(
#     ind,
#     perdidos,
#     width,
#     bottom=enviados_guardados,
#     yerr=perdidos_std,
#     label="Perdidos",
#     color="red",
# )

# plt.ylabel("Cantidad")
# plt.title("Enviados, Guardados y Perdidos por Experimento")
# plt.xticks(ind, labels)
# plt.legend()
# plt.show()
# plt.xticks(ind, labels)
# plt.legend()


import numpy as np
import matplotlib.pyplot as plt
import pandas as pd


def plot_experiments_stack(experiments):
    """
    Grafica Enviados, Guardados y Perdidos para un grupo de experimentos.
    experiments: lista de dicts (una fila del CSV por experimento)
    """

    # Filtrar experimentos válidos
    experiments_valid = [
        exp for exp in experiments if not pd.isnull(exp.get("Experimento"))
    ]

    # Ordenar por SizeBloque (convertir a float para evitar errores)
    experiments_valid.sort(key=lambda exp: float(exp.get("SizeBloque", 0)))

    if not experiments_valid:
        print("No hay experimentos válidos para graficar.")
        return

    N = len(experiments_valid)
    ind = np.arange(N)
    width = 0.5

    # Extraer datos
    enviados = [float(exp["Enviados"]) for exp in experiments_valid]
    guardados = [float(exp["Guardados"]) for exp in experiments_valid]
    perdidos = [float(exp["Perdidos"]) for exp in experiments_valid]

    labels = [str(int(exp["SizeBloque"])) for exp in experiments_valid]

    # Enviados netos (evitar negativos)
    enviados_netos = [max(e - g, 0) for e, g in zip(enviados, guardados)]

    fig = plt.figure(figsize=(10, 7))

    # Barras apiladas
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
    # plt.title("Enviados, Guardados y Perdidos por Experimento")
    plt.xticks(ind, labels)
    plt.legend(loc="lower center", bbox_to_anchor=(0.5, -0.15), ncol=3)

    plt.show()


# Ejemplo de uso
experimentos_microcortes = load_experiments("resultados_microcortes.csv")
plot_experiments_stack(experimentos_microcortes)

experimentos_bateria = load_experiments("resultados_bateria.csv")
plot_experiments_stack(experimentos_bateria)

experimentos_normal = load_experiments("resultados normal.csv")
plot_experiments_stack(experimentos_normal)
