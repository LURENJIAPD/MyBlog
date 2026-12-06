---
title: Docker 常用指令
date: 2024-04-11
slug: docker-commands
reading: 8
accent: "#5ce1e6"
cover: "</>"
---

# docker常用指令

## 1.启动服务相关命令

方式1:

```shell
sudo service docker start  # 启动Docker
sudo service docker stop  # 停止Docker
sudo service docker restart  # 重启Docker
sudo service docker status  # 查看Docker状态
```

方式2:

```sh
sudo systemctl start docker   # 启动Docker
sudo systemctl stop docker	  # 停止Docker
sudo systemctl enable docker  #设置开机自启
sudo systemctl restart docker # 重启Docker
```

## 2. docker容器相关命令

```shell
#查看docker容器
sudo docker ps    #查看当前运行的容器
sudo docker ps -a    #查看所有容器
sudo docker rm -f $(docker ps -aq)  #删除所有容器
```

```shell
#导入镜像包,两者都会恢复为镜像
#方法1
docker load < 镜像包
#方法2
sudo docker load -i 镜像包

#查看docker已有的镜像
sudo docker images

#给镜像重新打标签重命令
sudo docker tag 镜像id 新镜像名称:标签

#导入容器包,两者都会恢复为镜像
sudo docker import 路径

#删除镜像（镜像有创建过容器则需要删除容器才可以删除镜像）
sudo docker rmi 镜像名或镜像ID
#强制删除指定镜像
sudo docker rmi -f 镜像名或镜像ID	 

#删除所有容器
sudo docker rm -f $(docker ps -aq)
#删除指定容器
sudo docker rm 容器id或容器id
#强制删除指定容器
sudo docker rm -f 容器名或容器id

#启动容器
docker start 容器名或容器id

#进入容器内部
sudo docker exec -it 容器名或容器id /bin/bash

#将容器导成镜像
sudo docker commit -a "镜像作者" -m "提交成镜像的说明信息" 容器的名称 新镜像名称:标签

#docker 从本地内部传输文件到容器
sudo docker cp /home/hj/clickhouse-21.9.4.35（tgz） master:/opt/

#docker从容器内部传输文件到本地
sudo docker cp master:/opt/ /home/hj

#搜索镜像
sudo docker search 镜像名

#拉取镜像
sudo docker pull 仓库名称/标签

```

## 3 Docker容器操作

> 创建容器

```shell
sudo docker run [option] 镜像名:tag [向启动容器中传入的命令]
```

 常用可选参数说明：

| 参数     | 意义                                                         |
| -------- | ------------------------------------------------------------ |
| -i       | 表示以“交互模式”运行容器                                     |
| -t       | 表示容器启动后会进入其命令行。加入这两个参数后，容器创建就能登录进去。即分配一个伪终端。 |
| –name    | 为创建的容器命名                                             |
| -v       | 表示目录映射关系(前者是宿主机目录，后者是映射到宿主机上的目录，即 宿主机目录:容器中目录)，可以使用多个-v 做多个目录或文件映射。注意:最好做目录映射，在宿主机上做修改，然后 共享到容器上。 |
| -d       | 在run后面加上-d参数,则会创建一个守护式容器在后台运行(这样创建容器后不 会自动登录容器，如果只加-i -t 两个参数，创建后就会自动进去容器)。 |
| -p       | 表示端口映射，前者是宿主机端口，后者是容器内的映射端口。可以使用多个-p 做多个端口映射 |
| -e       | 为容器设置环境变量                                           |
| –network | 指定网桥                                                     |
| --ip     | 为容器指定静态IP地址                                         |



## 4. Docker封装Centos7大数据环境

> 前提是已经导入大数据镜像包:
>
> ![image-20240109132451551](https://hj-typora-images-1319512400.cos.ap-guangzhou.myqcloud.com/images/202401091324611.png)



### 4.1 自定义创建docker网络:

(这会创建一个自定义网络，允许在该网络内分配IP地址，并且子网为`192.168.1.0/24`)

```sh
sudo docker network create --subnet=192.168.1.0/24 mynet
```

### 4.2 master容器创建

创建一个名为master的容器,ip为192.168.1.10:

```sh
sudo docker run -d --privileged --name master --hostname master --network mynet --ip 192.168.1.10 \
  -p 16010:16010 -p 2181:2181 -p 3306:3306 -p 6379:6379 -p 8031:8031 -p 8032:8032 \
  -p 8033:8033 -p 8080:8080 -p 8081:8081 -p 8020:8020 -p 8088:8088 -p 8123:8123 \
  -p 9000:9000 -p 9083:9083 -p 9092:9092 -p 9866:9866 -p 9870:9870 -p 10000:10000 -p 1022:22\
  -p 60010:60010 -p 12321:12321 -p 4040:4040 -p 12345:12345 \
  -v /sys/fs/cgroup:/sys/fs/cgroup \
  bigdata:gxjzy /usr/sbin/init
```

==参数解释:==

- `sudo`: 使用超级用户权限执行命令。
- `docker run`: 运行一个Docker容器。
- `-d`: 在后台（detached）模式下运行容器。
- `--privileged`: 启用特权模式，提供容器内的一些功能需要更高的权限。
- `--name master`: 为容器指定一个名称为 "master"。
- `--hostname master`: 设置容器的主机名为 "master"。
- `--network mynet`: 将容器连接到名为 "mynet" 的自定义网络。
- `--ip 192.168.1.10`: 为容器指定静态IP地址。
- `-p`: 将主机端口映射到容器端口，允许从主机访问容器内的服务。
- `-v /sys/fs/cgroup:/sys/fs/cgroup`: 将主机的 `/sys/fs/cgroup` 目录挂载到容器中，用于容器内的资源限制和监控。
- `bigdata:gxjzy`: Docker镜像的名称和标签，指定要运行的容器的基础镜像。
- `/usr/sbin/init`: 启动容器时执行的初始化命令，通常用于启动系统服务。



### 4.3 slave1容器创建

> slave1:

创建一个名为slave1的容器,ip为192.168.1.20:

```sh
sudo docker run -d --privileged --name slave1 --hostname slave1 --network mynet --ip 192.168.1.20 \
  -v /sys/fs/cgroup:/sys/fs/cgroup -p 1023:22 \
  bigdata:gxjzy /usr/sbin/init
```

==参数解释:==

- `sudo`: 使用超级用户权限执行命令。
- `docker run`: 运行一个Docker容器。
- `-d`: 在后台（detached）模式下运行容器。
- `--privileged`: 启用特权模式，提供容器内的一些功能需要更高的权限。
- `--name slave1`: 为容器指定一个名称为 "slave1"。
- `--hostname slave1`: 设置容器的主机名为 "slave1"。
- `--network mynet`: 将容器连接到名为 "mynet" 的自定义网络。
- `--ip 192.168.1.20`: 为容器指定静态IP地址。
- `-v /sys/fs/cgroup:/sys/fs/cgroup`: 将主机的 `/sys/fs/cgroup` 目录挂载到容器中，用于容器内的资源限制和监控。
- `bigdata:gxjzy`: Docker镜像的名称和标签，指定要运行的容器的基础镜像。
- `/usr/sbin/init`: 启动容器时执行的初始化命令，通常用于启动系统服务。

### 4.4 slave2容器创建

> slave2:

创建一个名为slave2的容器,ip为192.168.1.30:

```sh
sudo docker run -d --privileged --name slave2 --hostname slave2 --network mynet --ip 192.168.1.30 \
  -v /sys/fs/cgroup:/sys/fs/cgroup -p 1024:22 \
  bigdata:gxjzy /usr/sbin/init
```

==参数解释:==

- `sudo`: 使用超级用户权限执行命令。
- `docker run`: 运行一个Docker容器。
- `-d`: 在后台（detached）模式下运行容器。
- `--privileged`: 启用特权模式，提供容器内的一些功能需要更高的权限。
- `--name slave2`: 为容器指定一个名称为 "slave2"。
- `--hostname slave2`: 设置容器的主机名为 "slave2"。
- `--network mynet`: 将容器连接到名为 "mynet" 的自定义网络。
- `--ip 192.168.1.30`: 为容器指定静态IP地址。
- `-v /sys/fs/cgroup:/sys/fs/cgroup`: 将主机的 `/sys/fs/cgroup` 目录挂载到容器中，用于容器内的资源限制和监控。
- `bigdata:gxjzy`: Docker镜像的名称和标签，指定要运行的容器的基础镜像。
- `/usr/sbin/init`: 启动容器时执行的初始化命令，通常用于启动系统服务。



查看创建情况：

```sh
sudo docker ps
```

![image-20240108011713901](https://hj-typora-images-1319512400.cos.ap-guangzhou.myqcloud.com/images/202401091321911.png)



进入容器指令：

```shell
docker exec -it master bash
docker exec -it slav1 bash
docker exec -it slav2 bash
```

## 5. asbru-cm工具的使用

1、

![image-20230320175907854](https://hj-typora-images-1319512400.cos.ap-guangzhou.myqcloud.com/images/202401091327126.png)

2、

![image-20230320180309740](https://hj-typora-images-1319512400.cos.ap-guangzhou.myqcloud.com/images/202401091327201.png)