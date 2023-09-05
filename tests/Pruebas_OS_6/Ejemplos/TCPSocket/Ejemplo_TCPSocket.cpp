/*
 * Copyright (c) 2006-2020 Arm Limited and affiliates.
 * SPDX-License-Identifier: Apache-2.0
 * Ejemplo sacado de: https://os.mbed.com/docs/mbed-os/v6.16/apis/tcpsocket.html
 */
#include "mbed.h"
#include "EthernetInterface.h"

// Network interface
EthernetInterface net;

// Socket demo
int main()
{
    //--Abro ethernet interface--
    printf("Ethernet socket example\n");
    net.connect();

    //--Veo la direccion de la red--
    SocketAddress a;
    net.get_ip_address(&a);
    printf("IP address: %s\n", a.get_ip_address() ? a.get_ip_address() : "None");

    //--Abro un socket en la interfaz de red y creo una conexión TCP a mbed.org--
    TCPSocket socket;
    socket.open(&net);

    net.gethostbyname("ifconfig.io", &a);
    a.set_port(80);
    socket.connect(a);

    //--Envio una solicitud http--
    char sbuffer[] = "GET / HTTP/1.1\r\nHost: ifconfig.io\r\n\r\n";
    int scount = socket.send(sbuffer, sizeof sbuffer);
    printf("sent %d [%.*s]\n", scount, strstr(sbuffer, "\r\n") - sbuffer, sbuffer);

    //--Recibo la respuesta http e imprimo resultado--
    char rbuffer[64];
    int rcount = socket.recv(rbuffer, sizeof rbuffer);
    printf("recv %d [%.*s]\n", rcount, strstr(rbuffer, "\r\n") - rbuffer, rbuffer);

    //--Cierro el socket, devolver memoria y desactivo la interfaz de red.--
    socket.close();

    //--Apago la interfaz de red--
    net.disconnect();
    printf("Done\n");
}
