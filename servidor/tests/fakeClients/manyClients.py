from fakeClient import fakeClient
import multiprocessing

def main():
    cant_clientes = 5
    for i in range(cant_clientes):
        process = multiprocessing.Process(target=fakeClient, args=(f"0{i}", i+3))
        # fakeClient(f"0{i}", n=i+3)
        process.start()



if __name__ == "__main__":
    main()
